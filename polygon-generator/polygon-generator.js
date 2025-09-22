// Polygon Generator - Interactive SVG Tool
// State variables
let polygonPoints = [];
let currentLayerView = false;
let lineVisibility = {};
let polygonVisible = true;
let pointsVisible = true;
let pointNumbersVisible = true;
let currentSides = 11;

/**
 * Toggle the configuration section visibility
 */
function toggleConfigSection() {
    const content = document.getElementById('configContent');
    const icon = document.querySelector('.collapse-icon');
    
    if (content.classList.contains('collapsed')) {
        content.classList.remove('collapsed');
        content.style.maxHeight = content.scrollHeight + 'px';
        icon.classList.remove('collapsed');
    } else {
        content.classList.add('collapsed');
        content.style.maxHeight = '0';
        icon.classList.add('collapsed');
    }
}

/**
 * Calculate polygon points based on center, radius, and number of sides
 */
function calculatePolygonPoints(centerX, centerY, radius, sides = 11) {
    const points = [];
    const angleStep = (2 * Math.PI) / sides;
    
    for (let i = 0; i < sides; i++) {
        const angle = i * angleStep + Math.PI / 2; // Start from bottom, go clockwise
        const x = centerX + radius * Math.cos(angle);
        const y = centerY + radius * Math.sin(angle);
        points.push({ x, y, index: i });
    }
    
    return points;
}

/**
 * Main function to generate the polygon and all its elements
 */
function generatePolygon() {
    const svg = document.getElementById('polygonSVG');
    const size = parseInt(document.getElementById('sizeSlider').value);
    const lineWidth = parseFloat(document.getElementById('lineWidthSlider').value);
    const pointSize = parseFloat(document.getElementById('pointSizeSlider').value);
    const showPolygon = document.getElementById('showPolygon').checked;
    const showPoints = document.getElementById('showPoints').checked;
    const showPointNumbers = document.getElementById('showPointNumbers').checked;
    const showLines = document.getElementById('showLines').checked;
    
    // Clear existing content
    svg.innerHTML = '';
    
    // Calculate polygon points
    const centerX = 400;
    const centerY = 350;
    polygonPoints = calculatePolygonPoints(centerX, centerY, size, currentSides);
    
    // Create layer groups
    const polygonGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    polygonGroup.setAttribute('id', 'polygon-layer');
    svg.appendChild(polygonGroup);
    
    const pointsGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    pointsGroup.setAttribute('id', 'points-layer');
    svg.appendChild(pointsGroup);
    
    // Generate connecting lines (each on its own layer)
    const lineGroups = [];
    const lineLabels = [];
    
    if (showLines) {
        for (let i = 0; i < polygonPoints.length; i++) {
            for (let j = i + 1; j < polygonPoints.length; j++) {
                const pointLabel1 = String(i + 1).padStart(2, '0');
                const pointLabel2 = String(j + 1).padStart(2, '0');
                const lineLabel = `${pointLabel1}-${pointLabel2}`;
                
                // Initialize visibility if not set
                if (lineVisibility[lineLabel] === undefined) {
                    lineVisibility[lineLabel] = true;
                }
                
                const lineGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
                lineGroup.setAttribute('id', `line-layer-${lineLabel}`);
                lineGroup.setAttribute('class', 'line-layer');
                
                const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
                line.setAttribute('x1', polygonPoints[i].x);
                line.setAttribute('y1', polygonPoints[i].y);
                line.setAttribute('x2', polygonPoints[j].x);
                line.setAttribute('y2', polygonPoints[j].y);
                line.setAttribute('stroke', `hsl(${(lineLabels.length * 137.5) % 360}, 70%, 50%)`);
                line.setAttribute('stroke-width', lineWidth);
                
                // Set visibility based on current state
                const baseOpacity = currentLayerView ? '0.3' : '0.7';
                line.setAttribute('opacity', lineVisibility[lineLabel] ? baseOpacity : '0');
                line.setAttribute('display', lineVisibility[lineLabel] ? 'block' : 'none');
                
                lineGroup.appendChild(line);
                svg.appendChild(lineGroup);
                lineGroups.push(lineGroup);
                lineLabels.push(lineLabel);
            }
        }
    }
    
    // Draw polygon outline
    if (showPolygon) {
        const polygon = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
        const pointsStr = polygonPoints.map(p => `${p.x},${p.y}`).join(' ');
        polygon.setAttribute('points', pointsStr);
        polygon.setAttribute('fill', 'none');
        polygon.setAttribute('stroke', '#333');
        polygon.setAttribute('stroke-width', lineWidth * 2);
        polygon.setAttribute('display', polygonVisible ? 'block' : 'none');
        polygonGroup.appendChild(polygon);
    }
    
    // Draw points
    if (showPoints) {
        polygonPoints.forEach((point, index) => {
            const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            circle.setAttribute('cx', point.x);
            circle.setAttribute('cy', point.y);
            circle.setAttribute('r', pointSize);
            circle.setAttribute('fill', '#ff4444');
            circle.setAttribute('stroke', '#333');
            circle.setAttribute('stroke-width', 1);
            circle.setAttribute('display', pointsVisible ? 'block' : 'none');
            
            pointsGroup.appendChild(circle);
            
            // Add point numbers separately
            if (showPointNumbers) {
                const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
                text.setAttribute('x', point.x + pointSize + 4);
                text.setAttribute('y', point.y + 4);
                text.setAttribute('font-family', 'Arial');
                text.setAttribute('font-size', '12');
                text.setAttribute('fill', '#333');
                text.setAttribute('display', pointNumbersVisible ? 'block' : 'none');
                text.textContent = index + 1;
                
                pointsGroup.appendChild(text);
            }
        });
    }
    
    updateLayerList(lineGroups.length, lineLabels);
    updateSliderValues();
}

/**
 * Update the number of sides and regenerate
 */
function updateSides() {
    const sidesInput = document.getElementById('sidesInput');
    const newSides = parseInt(sidesInput.value);
    
    if (newSides >= 3 && newSides <= 20) {
        currentSides = newSides;
        lineVisibility = {}; // Reset line visibility for new polygon
        generatePolygon();
    } else {
        alert('Please enter a number between 3 and 20');
        sidesInput.value = currentSides;
    }
}

/**
 * Update the layer control interface with organized point groups
 */
function updateLayerList(lineCount, lineLabels = []) {
    const layerList = document.getElementById('layerList');
    layerList.innerHTML = '';
    
    // Add polygon and points layers as buttons
    const polygonButtonClass = polygonVisible ? 'layer-button' : 'layer-button disabled';
    const polygonButtonText = polygonVisible ? 'Polygon Layer ✓' : 'Polygon Layer ✗';
    layerList.innerHTML += `<button class="${polygonButtonClass}" onclick="togglePolygonVisibility()">${polygonButtonText}</button>`;
    
    const pointsButtonClass = pointsVisible ? 'layer-button' : 'layer-button disabled';
    const pointsButtonText = pointsVisible ? 'Points Layer ✓' : 'Points Layer ✗';
    layerList.innerHTML += `<button class="${pointsButtonClass}" onclick="togglePointsVisibility()">${pointsButtonText}</button>`;
    
    // Organize lines by starting point (for display) and count all lines per point (for controls)
    const pointGroups = {};
    const pointLineCounts = {};
    
    lineLabels.forEach(label => {
        const [startPoint, endPoint] = label.split('-');
        
        // Organize by starting point for display
        if (!pointGroups[startPoint]) {
            pointGroups[startPoint] = [];
        }
        pointGroups[startPoint].push(label);
        
        // Count all lines involving each point
        [startPoint, endPoint].forEach(point => {
            if (!pointLineCounts[point]) {
                pointLineCounts[point] = 0;
            }
            pointLineCounts[point]++;
        });
    });
    
    // Create point groups
    Object.keys(pointGroups).sort().forEach(pointNum => {
        const lines = pointGroups[pointNum];
        const totalLinesForPoint = pointLineCounts[pointNum] || 0;
        const groupDiv = document.createElement('div');
        groupDiv.className = 'point-group';
        
        // Group header with controls
        const headerDiv = document.createElement('div');
        headerDiv.className = 'point-group-header';
        
        const titleSpan = document.createElement('span');
        titleSpan.className = 'point-group-title';
        titleSpan.textContent = `Point ${pointNum}`;
        
        const controlsDiv = document.createElement('div');
        controlsDiv.className = 'point-group-controls';
        
        const showAllBtn = document.createElement('button');
        showAllBtn.textContent = `Show All ${totalLinesForPoint}`;
        showAllBtn.onclick = () => togglePointGroupLines(pointNum, true);
        
        const hideAllBtn = document.createElement('button');
        hideAllBtn.textContent = `Hide All ${totalLinesForPoint}`;
        hideAllBtn.onclick = () => togglePointGroupLines(pointNum, false);
        
        controlsDiv.appendChild(showAllBtn);
        controlsDiv.appendChild(hideAllBtn);
        headerDiv.appendChild(titleSpan);
        headerDiv.appendChild(controlsDiv);
        
        // Line buttons row
        const lineRowDiv = document.createElement('div');
        lineRowDiv.className = 'line-row';
        
        lines.forEach(label => {
            const isVisible = lineVisibility[label] !== false;
            const button = document.createElement('button');
            button.className = isVisible ? 'layer-button' : 'layer-button disabled';
            button.textContent = isVisible ? `${label} ✓` : `${label} ✗`;
            button.onclick = () => toggleLineVisibility(label);
            lineRowDiv.appendChild(button);
        });
        
        groupDiv.appendChild(headerDiv);
        groupDiv.appendChild(lineRowDiv);
        layerList.appendChild(groupDiv);
    });
    
    // Add summary and bulk controls
    const summaryDiv = document.createElement('div');
    summaryDiv.innerHTML = `<div class="layer-item"><strong>Total: ${lineCount + 2} layers</strong></div>`;
    layerList.appendChild(summaryDiv);
    
    const bulkControlsDiv = document.createElement('div');
    bulkControlsDiv.style.marginTop = '10px';
    bulkControlsDiv.innerHTML = `
        <button onclick="showAllLayers()" style="margin: 2px; padding: 4px 8px; font-size: 12px;">Show All Layers</button>
        <button onclick="hideAllLayers()" style="margin: 2px; padding: 4px 8px; font-size: 12px;">Hide All Layers</button>
        <button onclick="showAllLines()" style="margin: 2px; padding: 4px 8px; font-size: 12px;">Show All Lines</button>
        <button onclick="hideAllLines()" style="margin: 2px; padding: 4px 8px; font-size: 12px;">Hide All Lines</button>
    `;
    layerList.appendChild(bulkControlsDiv);
}

/**
 * Toggle all lines for a specific point group
 */
function togglePointGroupLines(pointNum, show) {
    Object.keys(lineVisibility).forEach(lineLabel => {
        const [startPoint, endPoint] = lineLabel.split('-');
        // Check if this line involves the specified point (either as start or end)
        if (startPoint === pointNum || endPoint === pointNum) {
            lineVisibility[lineLabel] = show;
            const lineGroup = document.getElementById(`line-layer-${lineLabel}`);
            if (lineGroup) {
                const line = lineGroup.querySelector('line');
                if (show) {
                    const baseOpacity = currentLayerView ? '0.3' : '0.7';
                    line.setAttribute('opacity', baseOpacity);
                    line.setAttribute('display', 'block');
                } else {
                    line.setAttribute('opacity', '0');
                    line.setAttribute('display', 'none');
                }
            }
        }
    });
    updateLayerList(Object.keys(lineVisibility).length, Object.keys(lineVisibility));
}

// Layer visibility toggle functions
function togglePolygonVisibility() {
    polygonVisible = !polygonVisible;
    
    const polygonGroup = document.getElementById('polygon-layer');
    const polygon = polygonGroup.querySelector('polygon');
    
    if (polygon) {
        polygon.setAttribute('display', polygonVisible ? 'block' : 'none');
    }
    
    updateLayerList(Object.keys(lineVisibility).length, Object.keys(lineVisibility));
}

function togglePointsVisibility() {
    pointsVisible = !pointsVisible;
    
    const pointsGroup = document.getElementById('points-layer');
    const circles = pointsGroup.querySelectorAll('circle');
    const texts = pointsGroup.querySelectorAll('text');
    
    circles.forEach(circle => {
        circle.setAttribute('display', pointsVisible ? 'block' : 'none');
    });
    
    texts.forEach(text => {
        text.setAttribute('display', pointsVisible ? 'block' : 'none');
    });
    
    updateLayerList(Object.keys(lineVisibility).length, Object.keys(lineVisibility));
}

function showAllLayers() {
    polygonVisible = true;
    pointsVisible = true;
    showAllLines();
    generatePolygon();
}

function hideAllLayers() {
    polygonVisible = false;
    pointsVisible = false;
    hideAllLines();
    generatePolygon();
}

function toggleLineVisibility(lineLabel) {
    lineVisibility[lineLabel] = !lineVisibility[lineLabel];
    
    const lineGroup = document.getElementById(`line-layer-${lineLabel}`);
    const line = lineGroup.querySelector('line');
    
    if (lineVisibility[lineLabel]) {
        const baseOpacity = currentLayerView ? '0.3' : '0.7';
        line.setAttribute('opacity', baseOpacity);
        line.setAttribute('display', 'block');
    } else {
        line.setAttribute('opacity', '0');
        line.setAttribute('display', 'none');
    }
    
    updateLayerList(Object.keys(lineVisibility).length, Object.keys(lineVisibility));
}

function showAllLines() {
    Object.keys(lineVisibility).forEach(lineLabel => {
        lineVisibility[lineLabel] = true;
        const lineGroup = document.getElementById(`line-layer-${lineLabel}`);
        if (lineGroup) {
            const line = lineGroup.querySelector('line');
            const baseOpacity = currentLayerView ? '0.3' : '0.7';
            line.setAttribute('opacity', baseOpacity);
            line.setAttribute('display', 'block');
        }
    });
    updateLayerList(Object.keys(lineVisibility).length, Object.keys(lineVisibility));
}

function hideAllLines() {
    Object.keys(lineVisibility).forEach(lineLabel => {
        lineVisibility[lineLabel] = false;
        const lineGroup = document.getElementById(`line-layer-${lineLabel}`);
        if (lineGroup) {
            const line = lineGroup.querySelector('line');
            line.setAttribute('opacity', '0');
            line.setAttribute('display', 'none');
        }
    });
    updateLayerList(Object.keys(lineVisibility).length, Object.keys(lineVisibility));
}

function toggleLayerVisibility() {
    currentLayerView = !currentLayerView;
    const lines = document.querySelectorAll('.line-layer line');
    lines.forEach((line, index) => {
        const lineGroup = line.parentNode;
        const lineLabel = lineGroup.id.replace('line-layer-', '');
        
        if (lineVisibility[lineLabel]) {
            if (currentLayerView) {
                line.setAttribute('opacity', index % 10 === Math.floor(Date.now() / 500) % 10 ? '1' : '0.1');
            } else {
                line.setAttribute('opacity', '0.7');
            }
        }
    });
}

/**
 * Download the current SVG
 */
function downloadSVG() {
    const svg = document.getElementById('polygonSVG');
    const svgData = new XMLSerializer().serializeToString(svg);
    const svgBlob = new Blob([svgData], {type: 'image/svg+xml;charset=utf-8'});
    const svgUrl = URL.createObjectURL(svgBlob);
    
    const downloadLink = document.createElement('a');
    downloadLink.href = svgUrl;
    downloadLink.download = `${currentSides}-point-polygon.svg`;
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
}

/**
 * Update slider value displays
 */
function updateSliderValues() {
    document.getElementById('sizeValue').textContent = document.getElementById('sizeSlider').value;
    document.getElementById('lineWidthValue').textContent = document.getElementById('lineWidthSlider').value;
    document.getElementById('pointSizeValue').textContent = document.getElementById('pointSizeSlider').value;
}

// Event listeners for real-time updates
document.addEventListener('DOMContentLoaded', function() {
    // Initialize configuration section as expanded
    const configContent = document.getElementById('configContent');
    configContent.style.maxHeight = configContent.scrollHeight + 'px';
    
    document.getElementById('sizeSlider').addEventListener('input', generatePolygon);
    document.getElementById('lineWidthSlider').addEventListener('input', generatePolygon);
    document.getElementById('pointSizeSlider').addEventListener('input', generatePolygon);
    document.getElementById('showPolygon').addEventListener('change', generatePolygon);
    document.getElementById('showPoints').addEventListener('change', generatePolygon);
    document.getElementById('showPointNumbers').addEventListener('change', generatePolygon);
    document.getElementById('showLines').addEventListener('change', generatePolygon);
    
    // Generate initial polygon
    generatePolygon();
});