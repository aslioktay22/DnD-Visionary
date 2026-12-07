const CELL = 40;          // grid square size: must match #grid background-size in style.css
const TOKEN_SIZE = 35;    // must match .token width/height in style.css
const MAX_LOG = 50;       // keep the log from growing forever

const map = document.getElementById("battlemap");
const grid = document.getElementById("grid");
const upload = document.getElementById("mapUpload");
const log = document.getElementById("actionLog");
const tokenForm = document.getElementById("tokenForm");
const tokenName = document.getElementById("tokenName");
const gridButton = document.getElementById("gridButton");

// Each campaign gets its own saved map
const campaignId = sessionStorage.getItem("activeCampaign") || "standalone";
const STORAGE_KEY = "battlemap-" + campaignId;

let state = loadState();

// ----- Saving & loading -----
function loadState() {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
        if (saved) return saved;
    } catch (error) {}
    return { tokens: [], grid: true, image: null, nextId: 1 };
}

function saveState() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        return true;
    } catch (error) {
        addLog("Couldn't save: browser storage is full.");
        return false;
    }
}
// ----- Action log -----
const logLatest = document.getElementById("logLatest");

function addLog(message) {
    const entry = document.createElement("p");
    entry.textContent = message;
    log.appendChild(entry);
    while (log.children.length > MAX_LOG) {
        log.firstElementChild.remove();
    }
    log.scrollTop = log.scrollHeight;
    logLatest.textContent = message;     // shown in the closed bar
}

// ----- Token helpers -----
function initials(name) {
    const words = name.trim().split(/\s+/);
    const letters = words.length > 1 ? words[0][0] + words[1][0] : name.slice(0, 2);
    return letters.toUpperCase();
}

function placeElement(element, x, y) {
    element.style.left = x + "px";
    element.style.top = y + "px";
}

// Snap a position to the middle of the nearest grid square (inside the map)
function snap(value, mapSize) {
    const offset = (CELL - TOKEN_SIZE) / 2;
    const lastCell = Math.floor(mapSize / CELL) - 1;
    const cell = Math.max(0, Math.min(Math.round((value - offset) / CELL), lastCell));
    return cell * CELL + offset;
}

function tokenElement(id) {
    return map.querySelector(`.token[data-id="${id}"]`);
}

// First empty square from the top-left, for new tokens
function findEmptySquare() {
    const offset = (CELL - TOKEN_SIZE) / 2;
    const cols = Math.floor(map.clientWidth / CELL);
    const rows = Math.floor(map.clientHeight / CELL);

    for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
            const x = col * CELL + offset;
            const y = row * CELL + offset;
            if (!state.tokens.some(t => t.x === x && t.y === y)) return { x, y };
        }
    }
    return { x: offset, y: offset };
}

// ----- Moving & removing -----
function moveToken(token, x, y) {
    const newX = snap(x, map.clientWidth);
    const newY = snap(y, map.clientHeight);
    const moved = newX !== token.x || newY !== token.y;

    token.x = newX;
    token.y = newY;
    placeElement(tokenElement(token.id), newX, newY);

    if (moved) {
        saveState();
        addLog(`${token.name} moved.`);
    }
}

function removeToken(token) {
    state.tokens = state.tokens.filter(t => t.id !== token.id);
    const element = tokenElement(token.id);
    if (element) element.remove();
    saveState();
    addLog(`${token.name} removed.`);
}

// ----- Building a token on the map -----
function createTokenElement(token) {
    const element = document.createElement("div");
    element.className = "token";
    element.dataset.id = token.id;
    element.textContent = initials(token.name);
    element.title = token.name;
    element.style.background = token.color;
    element.tabIndex = 0;
    element.setAttribute("role", "button");
    element.setAttribute("aria-label", `${token.name} token`);
    placeElement(element, token.x, token.y);

    // Drag with mouse, pen or touch
    element.addEventListener("pointerdown", (event) => {
        event.preventDefault();
        element.setPointerCapture(event.pointerId);
        element.classList.add("dragging");

        const tokenRect = element.getBoundingClientRect();
        const grabX = event.clientX - tokenRect.left;
        const grabY = event.clientY - tokenRect.top;

        function onMove(moveEvent) {
            const mapRect = map.getBoundingClientRect();
            let x = moveEvent.clientX - mapRect.left - grabX;
            let y = moveEvent.clientY - mapRect.top - grabY;
            x = Math.max(0, Math.min(x, map.clientWidth - TOKEN_SIZE));
            y = Math.max(0, Math.min(y, map.clientHeight - TOKEN_SIZE));
            placeElement(element, x, y);
        }

        function onUp() {
            element.removeEventListener("pointermove", onMove);
            element.removeEventListener("pointerup", onUp);
            element.removeEventListener("pointercancel", onUp);
            element.classList.remove("dragging");
            moveToken(token, parseFloat(element.style.left), parseFloat(element.style.top));
        }

        element.addEventListener("pointermove", onMove);
        element.addEventListener("pointerup", onUp);
        element.addEventListener("pointercancel", onUp);
    });

    // Double-click removes
    element.addEventListener("dblclick", () => removeToken(token));

    // Keyboard: arrows move one square, Delete removes
    element.addEventListener("keydown", (event) => {
        const moves = {
            ArrowLeft: [-1, 0], ArrowRight: [1, 0],
            ArrowUp: [0, -1], ArrowDown: [0, 1]
        };
        if (moves[event.key]) {
            event.preventDefault();
            const [dx, dy] = moves[event.key];
            moveToken(token, token.x + dx * CELL, token.y + dy * CELL);
        } else if (event.key === "Delete" || event.key === "Backspace") {
            event.preventDefault();
            removeToken(token);
        }
    });

    return element;
}

function renderTokens() {
    map.querySelectorAll(".token").forEach(t => t.remove());
    state.tokens.forEach(token => map.appendChild(createTokenElement(token)));
}

// ----- Add token -----
tokenForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = tokenName.value.trim() || `Token ${state.nextId}`;
    const color = tokenForm.querySelector('input[name="tokenColor"]:checked').value;
    const spot = findEmptySquare();

    const token = { id: state.nextId++, name, color, x: spot.x, y: spot.y };
    state.tokens.push(token);
    map.appendChild(createTokenElement(token));
    saveState();
    addLog(`${name} added.`);
    tokenName.value = "";
});

// ----- Upload map (shrunk so it fits in browser storage) -----
function applyMapImage() {
    map.style.backgroundImage = state.image ? `url("${state.image}")` : "";
}

document.getElementById("uploadButton").addEventListener("click", () => upload.click());

upload.addEventListener("change", () => {
    const file = upload.files[0];
    upload.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
        addLog("Please choose an image file.");
        return;
    }

    const reader = new FileReader();
    reader.onload = () => {
        const image = new Image();
        image.onload = () => {
            const scale = Math.min(1, map.clientWidth / image.width, map.clientHeight / image.height);
            const canvas = document.createElement("canvas");
            canvas.width = Math.round(image.width * scale);
            canvas.height = Math.round(image.height * scale);

            const context = canvas.getContext("2d");
            context.fillStyle = "#5D4886";       // background for transparent images
            context.fillRect(0, 0, canvas.width, canvas.height);
            context.drawImage(image, 0, 0, canvas.width, canvas.height);

            const previousImage = state.image;
            state.image = canvas.toDataURL("image/jpeg", 0.85);

            if (saveState()) {
                applyMapImage();
                addLog("Map uploaded.");
            } else {
                state.image = previousImage;    // too big: keep the old map
            }
        };
        image.onerror = () => addLog("Couldn't read that image.");
        image.src = reader.result;
    };
    reader.readAsDataURL(file);
});

// ----- Grid on/off -----
function applyGrid() {
    grid.hidden = !state.grid;
    gridButton.setAttribute("aria-pressed", String(state.grid));
    gridButton.textContent = state.grid ? "Grid: On" : "Grid: Off";
}

gridButton.addEventListener("click", () => {
    state.grid = !state.grid;
    applyGrid();
    saveState();
});

// ----- Clear all tokens -----
document.getElementById("clearButton").addEventListener("click", () => {
    if (state.tokens.length === 0) return;
    if (!confirm("Remove all tokens from this map?")) return;

    state.tokens = [];
    renderTokens();
    saveState();
    addLog("All tokens cleared.");
});

// ----- Start -----
applyMapImage();
applyGrid();
renderTokens();
addLog(state.tokens.length
    ? `Map loaded with ${state.tokens.length} token${state.tokens.length === 1 ? "" : "s"}.`
    : "Battlemap ready.");

// ----- Update when another page (like the Tokens tab) changes this map -----
window.addEventListener("storage", (event) => {
    if (event.key !== STORAGE_KEY) return;

    const oldIds = new Set(state.tokens.map(t => t.id));
    state = loadState();
    applyMapImage();
    applyGrid();
    renderTokens();

    state.tokens
        .filter(t => !oldIds.has(t.id))
        .forEach(t => addLog(`${t.name} placed on the map.`));
});