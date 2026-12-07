const CELL = 40;
const TOKEN_SIZE = 35;
const MAP_WIDTH = 1200;
const MAP_HEIGHT = 720;
const TOKEN_COLORS = ["#FEF78D", "#8CC1F5", "#D4C9EF", "#FFFFFF"];

const campaignId = sessionStorage.getItem("activeCampaign");
const MAP_KEY = "battlemap-" + campaignId;

const list = document.getElementById("cc-list");
const emptyState = document.getElementById("cc-empty");

// ----- The battlemap's saved data (same storage the battlemap uses) -----
function loadMap() {
    try {
        const saved = JSON.parse(localStorage.getItem(MAP_KEY));
        if (saved) return saved;
    } catch (error) {}
    return { tokens: [], grid: true, image: null, nextId: 1 };
}

function saveMap(state) {
    try {
        localStorage.setItem(MAP_KEY, JSON.stringify(state));
        return true;
    } catch (error) {
        return false;
    }
}

// First empty square from the top-left
function findEmptySquare(tokens) {
    const offset = (CELL - TOKEN_SIZE) / 2;
    for (let row = 0; row < MAP_HEIGHT / CELL; row++) {
        for (let col = 0; col < MAP_WIDTH / CELL; col++) {
            const x = col * CELL + offset;
            const y = row * CELL + offset;
            if (!tokens.some(t => t.x === x && t.y === y)) return { x, y };
        }
    }
    return { x: offset, y: offset };
}

function placeOnMap(username, character, color) {
    const state = loadMap();
    if (state.tokens.some(t => t.owner === username)) return;   // already there

    const spot = findEmptySquare(state.tokens);
    state.tokens.push({
        id: state.nextId++,
        name: character.name,
        color: color,
        x: spot.x,
        y: spot.y,
        owner: username          // remembers whose character this token is
    });
    saveMap(state);
    render();
}

// ----- Build the list -----
function render() {
    const campaign = getCampaign(campaignId);
    list.replaceChildren();

    if (!campaign) {
        emptyState.textContent = "Open this from inside a campaign.";
        emptyState.hidden = false;
        return;
    }

    const people = [campaign.dm, ...campaign.members];
    const tokensOnMap = loadMap().tokens;
    let shown = 0;

    people.forEach((username, index) => {
        const character = getCampaignCharacter(campaign.id, username);
        if (!character || !character.name) return;   // no character chosen yet
        shown++;

        const item = document.createElement("li");
        item.className = "cc-card";

        const name = document.createElement("span");
        name.className = "cc-name";
        name.textContent = character.name;

        const player = document.createElement("span");
        player.className = "cc-player";
        player.textContent = "Played by " + username + (username === campaign.dm ? " (DM)" : "");

        const stats = document.createElement("span");
        stats.className = "cc-stats";
        const init = (character.initiative >= 0 ? "+" : "") + character.initiative;
        stats.textContent = `HP ${character.hp}/${character.hpMax} · AC ${character.ac} · Init ${init}`;

        const button = document.createElement("button");
        button.type = "button";
        button.className = "btn btn-yellow";
        const onMap = tokensOnMap.some(t => t.owner === username);
        button.textContent = onMap ? "On the map ✓" : "Place on map";
        button.disabled = onMap;
        button.addEventListener("click", () =>
            placeOnMap(username, character, TOKEN_COLORS[index % TOKEN_COLORS.length]));

        item.append(name, player, stats, button);
        list.append(item);
    });

    if (shown === 0) {
        emptyState.innerHTML = "No characters yet. Choose one under <strong>My Character</strong>.";
    }
    emptyState.hidden = shown > 0;
}

render();

// Refresh when a character changes or the map changes in the other panels
window.addEventListener("storage", (event) => {
    if (event.key === "campaigns" || event.key === "dnd_characters" || event.key === MAP_KEY) {
        render();
    }
});