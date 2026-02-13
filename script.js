const gridContainer = document.getElementById('grid-container');
const statusText = document.getElementById('status-text');

const ROWS = 20;
const COLS = 20;
let grid = []; // 2D Array of Node Objects
let startNode = { r: 2, c: 2 };
let endNode = { r: 17, c: 17 };
let isRunning = false;
let isDrawing = false;

// 1. Initialize Grid
function createGrid() {
    gridContainer.innerHTML = '';
    grid = [];
    
    for (let r = 0; r < ROWS; r++) {
        let rowArray = [];
        for (let c = 0; c < COLS; c++) {
            const nodeDiv = document.createElement('div');
            nodeDiv.className = 'node';
            nodeDiv.dataset.r = r;
            nodeDiv.dataset.c = c;
            
            // Interaction Listeners
            nodeDiv.addEventListener('mousedown', () => { isDrawing = true; toggleWall(r, c); });
            nodeDiv.addEventListener('mouseover', () => { if(isDrawing) toggleWall(r, c); });
            nodeDiv.addEventListener('mouseup', () => isDrawing = false);

            if (r === startNode.r && c === startNode.c) nodeDiv.classList.add('start');
            if (r === endNode.r && c === endNode.c) nodeDiv.classList.add('end');

            gridContainer.appendChild(nodeDiv);
            
            // Logic Object
            rowArray.push({
                r, c,
                isWall: false,
                g: Infinity, // Cost from start
                h: 0,        // Heuristic to end
                f: Infinity, // Total cost
                parent: null,
                div: nodeDiv
            });
        }
        grid.push(rowArray);
    }
}

// 2. Interaction Logic
function toggleWall(r, c) {
    if (isRunning) return;
    // Don't overwrite start/end
    if ((r === startNode.r && c === startNode.c) || (r === endNode.r && c === endNode.c)) return;

    const node = grid[r][c];
    node.isWall = !node.isWall;
    if (node.isWall) node.div.classList.add('wall');
    else node.div.classList.remove('wall');
}

// 3. THE A* ALGORITHM
async function visualize() {
    if (isRunning) return;
    isRunning = true;
    clearPathStyles(); // Keep walls, clear old path
    statusText.innerText = "Thinking...";

    let openSet = []; // Nodes to be evaluated
    let closedSet = []; // Nodes already evaluated

    let start = grid[startNode.r][startNode.c];
    let end = grid[endNode.r][endNode.c];

    start.g = 0;
    start.f = heuristic(start, end);
    openSet.push(start);

    while (openSet.length > 0) {
        // A. Find node in OpenSet with lowest F cost
        let winner = 0;
        for (let i = 0; i < openSet.length; i++) {
            if (openSet[i].f < openSet[winner].f) {
                winner = i;
            }
        }
        let current = openSet[winner];

        // B. Check if we reached the end
        if (current === end) {
            await reconstructPath(current);
            statusText.innerText = "Path Found!";
            isRunning = false;
            return;
        }

        // C. Move current from Open to Closed
        openSet.splice(winner, 1);
        closedSet.push(current);
        
        // Visual: Mark as visited (unless start/end)
        if (current !== start && current !== end) {
            current.div.classList.add('visited');
            await sleep(10); // Animation delay
        }

        // D. Check Neighbors
        let neighbors = getNeighbors(current);
        for (let neighbor of neighbors) {
            if (closedSet.includes(neighbor) || neighbor.isWall) continue;

            let tempG = current.g + 1; // Assuming distance between grid cells is 1

            if (!openSet.includes(neighbor)) {
                openSet.push(neighbor);
            } else if (tempG >= neighbor.g) {
                continue; // This is not a better path
            }

            // This path is the best until now. Record it!
            neighbor.parent = current;
            neighbor.g = tempG;
            neighbor.h = heuristic(neighbor, end);
            neighbor.f = neighbor.g + neighbor.h;
        }
    }

    statusText.innerText = "No Path Possible!";
    isRunning = false;
}

// 4. Helper: Manhattan Heuristic
function heuristic(a, b) {
    // Math.abs(x1 - x2) + Math.abs(y1 - y2)
    return Math.abs(a.r - b.r) + Math.abs(a.c - b.c);
}

// 5. Helper: Get Neighbors (Up, Down, Left, Right)
function getNeighbors(node) {
    let neighbors = [];
    let { r, c } = node;
    
    if (r > 0) neighbors.push(grid[r - 1][c]); // Up
    if (r < ROWS - 1) neighbors.push(grid[r + 1][c]); // Down
    if (c > 0) neighbors.push(grid[r][c - 1]); // Left
    if (c < COLS - 1) neighbors.push(grid[r][c + 1]); // Right
    
    return neighbors;
}

// 6. Trace Path Backwards
async function reconstructPath(current) {
    let temp = current;
    while (temp.parent) {
        if (temp !== grid[endNode.r][endNode.c]) {
            temp.div.classList.add('path');
        }
        temp = temp.parent;
        await sleep(30);
    }
}

// Utilities
function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

function clearWalls() {
    grid.flat().forEach(node => {
        node.isWall = false;
        node.div.classList.remove('wall');
    });
    clearPathStyles();
}

function clearPathStyles() {
    grid.flat().forEach(node => {
        node.div.classList.remove('visited', 'path');
        node.g = Infinity;
        node.f = Infinity;
        node.parent = null;
    });
}

function resetGrid() {
    createGrid();
    isRunning = false;
    statusText.innerText = 'Draw walls, then click "Find Path"';
}

// Init
createGrid();
