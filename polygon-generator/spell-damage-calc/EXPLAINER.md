# The Arcane Damage Compendium — Explainer

A D&D 5e spell damage calculator that computes **exact probability distributions** (not simulations) for spell damage, accounting for saving throws, multiple targets, and different target difficulties.

---

## What the App Does

The tool lets you compare spells side-by-side to answer: *"Which spell will deal the most damage on average?"*

You configure:
- **Caster Level** (1–20) and **Casting Stat Modifier** — used to derive your Spell Save DC and Proficiency Bonus.
- **Spells** — each with a dice notation, save type, and (optionally) a per-spell target count.
- **Multi-target mode** — a checkbox that replaces all per-spell target counts with a single shared value, making it easy to compare spells hitting the same number of enemies.

The app then shows:
1. A **probability curve chart** ("Bell Curves of Destruction") — the full probability distribution of per-target damage under three save scenarios.
2. A **stats table** — expected total damage (all targets combined) for each spell against easy, average, and tough targets. When multiple targets are in play, the per-target average is shown in parentheses after the total, floored to the nearest integer.
3. A **recommendation** — whichever spell has the highest expected damage against an average target.

---

## The Math

### Proficiency Bonus

Follows the standard D&D 5e table, calculated as:

```
Proficiency Bonus = ceil(Caster Level / 4) + 1
```

| Level | Proficiency Bonus |
|-------|-------------------|
| 1–4   | +2                |
| 5–8   | +3                |
| 9–12  | +4                |
| 13–16 | +5                |
| 17–20 | +6                |

### Spell Save DC

```
Spell Save DC = 8 + Proficiency Bonus + Casting Stat Modifier
```

For example: a level 5 wizard with +3 Intelligence has DC = 8 + 3 + 3 = **14**.

---

### Probability of Failing a Save

A target fails a saving throw if their d20 roll + their save bonus is *less than* the DC.

```
P(fail) = clamp(DC − save_bonus − 1, 0, 20) / 20
```

The d20 is treated as uniform over [1, 20]. The formula counts how many of the 20 faces result in failure.

**Examples at DC 14:**

| Target Save Bonus | Faces That Fail | P(fail) |
|:-----------------:|:---------------:|:-------:|
| +0 (easy)         | 13              | 65%     |
| +3 (average)      | 10              | 50%     |
| +6 (tough)        | 7               | 35%     |

---

### Dice Distribution — Exact Convolution

Rather than running a Monte Carlo simulation, the app computes the **exact probability distribution** of any dice expression using polynomial convolution.

#### Single die

A single dN die produces a uniform distribution:

```
P(result = k) = 1/N   for k ∈ {1, 2, …, N}
```

#### Multiple dice / combined expressions

To combine two independent random variables X and Y, their probability distributions are convolved:

```
P(X + Y = n) = Σ P(X = i) · P(Y = n − i)   for all valid i
```

This is applied iteratively: `NdS` is computed by convolving a single dS distribution N times. Mixed expressions like `4d8 + 2d6` convolve the two groups together. Flat bonuses (e.g. `+40`) shift the distribution by that amount.

The result is an array where index `i` holds the exact probability of rolling a total of `i`.

---

### Applying a Saving Throw

For spells that allow a save (standard 5e: full damage on failure, half on success):

```
P(deal damage = d) = P(fail) · P(base = d)
                   + P(pass) · P(base = 2d)
```

Equivalently, the output distribution mixes:
- **Full-damage** branch weighted by `P(fail)`
- **Half-damage** branch weighted by `1 − P(fail)`, where every result is floored to `floor(d / 2)`

Spells with **no save** (e.g. Magic Missile, or attack-roll spells modelled as no-save) use the raw base distribution directly.

---

### Multi-Target Total Damage

For spells hitting N targets, the **total** damage distribution is computed by convolving the per-target distribution N times:

```
Total dist = per-target dist ⊛ per-target dist ⊛ … (N times)
```

This gives the exact distribution of combined damage across all targets, assuming each target's save roll is independent.

**Multi-target mode** sets N to a single shared value for all spells, so comparisons are apples-to-apples. The per-target average shown in the stats table is:

```
Per-target avg = floor(E[total] / N)
```

---

### Expected Value

Expected damage is the probability-weighted sum over all outcomes:

```
E[damage] = Σ (i · P(damage = i))   for all i
```

This is what appears in the stats table. The "recommendation" picks the spell with the highest expected total damage against an **average target** (save bonus +3).

---

## Chart Scenarios

The probability curve chart plots per-target damage distributions under three scenarios:

| Line Style      | Save Bonus | Meaning                          |
|-----------------|:----------:|----------------------------------|
| Solid           | —          | All targets fail (P(fail) = 100%) — best case, also used for no-save spells |
| Dashed (long)   | +3         | Average target                   |
| Dotted (short)  | +6         | Tough target                     |

---

## Stat Table Scenarios

| Column         | Target Save Bonus | Colour |
|----------------|:-----------------:|--------|
| Easy target    | +0                | Green  |
| Average target | +3                | Orange |
| Tough target   | +6                | Red    |

The fail percentages shown in each column header are computed live from your current Spell Save DC.

Each cell shows **total expected damage** across all targets. When N > 1, a dimmed figure in parentheses shows the **per-target average** (`floor(total / N)`), making it easy to read both the AoE output and the single-target efficiency at a glance.

---

## Dice Notation Format

The app accepts expressions of the form:

```
NdS              e.g.  8d6
NdS+MdT          e.g.  4d8+2d6
NdS+flat         e.g.  1d4+1
NdS+MdT+flat     e.g.  10d6+40   (Disintegrate)
```

Parsing is additive only — subtraction is not supported.

---

## Pre-loaded Quick-Add Spells

| Spell          | Dice       | Save | Notes                              |
|----------------|------------|------|------------------------------------|
| Fireball       | 8d6        | DEX  |                                    |
| Lightning Bolt | 8d6        | DEX  |                                    |
| Cone of Cold   | 8d8        | CON  |                                    |
| Blight         | 8d8        | CON  |                                    |
| Ice Storm      | 4d8+2d6    | DEX  | Combined bludgeoning + cold dice   |
| Shatter        | 3d8        | CON  |                                    |
| Scorching Ray  | 2d6        | none | Modelled as no-save (attack roll)  |
| Magic Missile  | 1d4+1      | none | 3 targets (three darts)            |
| Disintegrate   | 10d6+40    | DEX  |                                    |
| Chain Lightning| 10d8       | DEX  |                                    |
