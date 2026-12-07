function getCharacters() {
    const saved = localStorage.getItem("dnd_characters"); // This needs to be replaced with our actual backend logic
    if (saved) return JSON.parse(saved);


    // Temporary hardcoded characters for testing purposes
    return [
    {
      id: "1",
      name: "John Doe",
      level: 7,
      race: "Human",
      class: "Bard",
      campaign: "Bane's Lair Campaign",
      avatar: "images/default-avatar.png"
    },
    {
      id: "2",
      name: "Dohn Roe",
      level: 1,
      race: "Half Elf",
      class: "Barbarian",
      campaign: "",
      avatar: "images/default-avatar.png"
    }
  ];
}

function renderCharacters() {
    const container = document.getElementById("character-list");
    const template = document.getElementById("character-card-template");
    const characters = getCharacters();

    container.innerHTML = "";

    if (characters.length === 0) {
        container.innerHTML = `<p class="characters-empty">You haven't created any characters yet. Click "Create a Character" below to get started!</p>`;
        return;
    }

    characters.forEach((char) => {
        const clone = template.content.cloneNode(true);

        // Character Portrait
        const img = clone.querySelector(".character-avatar");
        img.src = char.avatar || "images/default-avatar.png";
        img.alt = `${char.name}'s portrait`;

        // Character Info (Ex: "Level 7 | Human | Bard | Bane's Lair Campaign")
        clone.querySelector(".character-name").textContent = char.name;
        const details= [`Level ${char.level}`, char.race, char.class];
        if (char.campaign) details.push(char.campaign);
        clone.querySelector(".character-meta").textContent = details.join(" | ");

        // Action Buttons
        clone.querySelector(".character-view").href = `character-sheet.html?id=${encodeURIComponent(char.id)}`;
        clone.querySelector(".character-edit").href = `character-editor.html?id=${encodeURIComponent(char.id)}`;
        clone.querySelector(".character-delete").addEventListener("click", () => {
            deleteCharacter(char.id, char.name);
        });
        container.appendChild(clone);
    });
}

function deleteCharacter(id, name) {
    if (!confirm(`Are you sure you want to delete ${name}? This action cannot be undone.`)) return;

    const updated = getCharacters().filter((char) => char.id !== id);
    localStorage.setItem("dnd_characters", JSON.stringify(updated));
    renderCharacters();
}

document.addEventListener("DOMContentLoaded", renderCharacters);

// character builder & editor logic

const STORAGE_KEY = "dnd_characters";
const API_2024_BASE = "https://dnd5eapi.co";

/* ---------------- 2024 CORE RULES DATA ---------------- */
const DND_2024_CLASSES = [
    { index: "barbarian", name: "Barbarian", hit_die: 12, primary: "Strength", saves: ["Strength", "Constitution"], desc: "A fierce warrior of primitive background who can enter a battle rage." },
    { index: "bard", name: "Bard", hit_die: 8, primary: "Charisma", saves: ["Dexterity", "Charisma"], desc: "An inspiring magician whose power echoes the music of creation." },
    { index: "cleric", name: "Cleric", hit_die: 8, primary: "Wisdom", saves: ["Wisdom", "Charisma"], desc: "A priestly champion who wields divine magic in service of a higher power." },
    { index: "druid", name: "Druid", hit_die: 8, primary: "Wisdom", saves: ["Intelligence", "Wisdom"], desc: "A priest of the Old Faith, wielding the powers of nature and adopting animal forms." },
    { index: "fighter", name: "Fighter", hit_die: 10, primary: "Strength or Dexterity", saves: ["Strength", "Constitution"], desc: "A master of martial combat, skilled with a variety of weapons and armor." },
    { index: "monk", name: "Monk", hit_die: 8, primary: "Dexterity & Wisdom", saves: ["Strength", "Dexterity"], desc: "A master of martial arts, harnessing the power of the body in pursuit of perfection." },
    { index: "paladin", name: "Paladin", hit_die: 10, primary: "Strength & Charisma", saves: ["Wisdom", "Charisma"], desc: "A holy warrior bound to a sacred oath." },
    { index: "ranger", name: "Ranger", hit_die: 10, primary: "Dexterity & Wisdom", saves: ["Strength", "Dexterity"], desc: "A warrior who combats threats on the edges of civilization." },
    { index: "rogue", name: "Rogue", hit_die: 8, primary: "Dexterity", saves: ["Dexterity", "Intelligence"], desc: "A scoundrel who uses stealth and trickery to overcome obstacles and enemies." },
    { index: "sorcerer", name: "Sorcerer", hit_die: 6, primary: "Charisma", saves: ["Constitution", "Charisma"], desc: "A spellcaster who draws on inherent magic from a gift or bloodline." },
    { index: "warlock", name: "Warlock", hit_die: 8, primary: "Charisma", saves: ["Wisdom", "Charisma"], desc: "A wielder of magic derived from a bargain with an extraplanar entity." },
    { index: "wizard", name: "Wizard", hit_die: 6, primary: "Intelligence", saves: ["Intelligence", "Wisdom"], desc: "A scholarly magic-user capable of manipulating the structures of reality." }
];

const DND_2024_BACKGROUNDS = [
    { name: "Acolyte", feat: "Magic Initiate (Cleric)", abilities: ["INT", "WIS", "CHA"], skills: "Insight, Religion" },
    { name: "Artisan", feat: "Crafter", abilities: ["STR", "DEX", "INT"], skills: "Investigation, Persuasion" },
    { name: "Charlatan", feat: "Skilled", abilities: ["DEX", "CON", "CHA"], skills: "Deception, Sleight of Hand" },
    { name: "Criminal", feat: "Alert", abilities: ["DEX", "CON", "INT"], skills: "Sleight of Hand, Stealth" },
    { name: "Entertainer", feat: "Musician", abilities: ["STR", "DEX", "CHA"], skills: "Acrobatics, Performance" },
    { name: "Farmer", feat: "Tough", abilities: ["STR", "CON", "WIS"], skills: "Animal Handling, Nature" },
    { name: "Guard", feat: "Alert", abilities: ["STR", "INT", "WIS"], skills: "Athletics, Perception" },
    { name: "Guide", feat: "Magic Initiate (Druid)", abilities: ["DEX", "CON", "WIS"], skills: "Stealth, Survival" },
    { name: "Hermit", feat: "Healer", abilities: ["CON", "WIS", "CHA"], skills: "Medicine, Religion" },
    { name: "Merchant", feat: "Lucky", abilities: ["CON", "INT", "CHA"], skills: "Animal Handling, Persuasion" },
    { name: "Noble", feat: "Skilled", abilities: ["STR", "INT", "CHA"], skills: "History, Persuasion" },
    { name: "Sage", feat: "Magic Initiate (Wizard)", abilities: ["CON", "INT", "WIS"], skills: "Arcana, History" },
    { name: "Sailor", feat: "Tavern Brawler", abilities: ["STR", "DEX", "WIS"], skills: "Acrobatics, Perception" },
    { name: "Scribe", feat: "Skilled", abilities: ["DEX", "INT", "WIS"], skills: "Investigation, Perception" },
    { name: "Soldier", feat: "Savage Attacker", abilities: ["STR", "DEX", "CON"], skills: "Athletics, Intimidation" },
    { name: "Wayfarer", feat: "Lucky", abilities: ["DEX", "WIS", "CHA"], skills: "Insight, Stealth" }
];

const DND_2024_ORIGIN_FEATS = [
    "Alert", "Crafter", "Healer", "Lucky",
    "Magic Initiate (Cleric)", "Magic Initiate (Druid)", "Magic Initiate (Wizard)",
    "Musician", "Savage Attacker", "Skilled", "Tavern Brawler", "Tough"
];

const DND_2024_SPECIES = [
    "Aasimar", "Dragonborn", "Dwarf", "Elf", "Gnome",
    "Goliath", "Halfling", "Human", "Orc", "Tiefling"
];

const DND_2024_LANGUAGES = [
    "Common Sign Language", "Draconic", "Dwarvish", "Elvish", "Giant",
    "Gnomish", "Goblin", "Halfling", "Orc", "Abyssal",
    "Celestial", "Deep Speech", "Infernal", "Primordial", "Sylvan", "Undercommon"
];

const ABILITIES = ["STR", "DEX", "CON", "INT", "WIS", "CHA"];
const POINT_COSTS = { 8: 0, 9: 1, 10: 2, 11: 3, 12: 4, 13: 5, 14: 7, 15: 9 };

/* ---------------- STORAGE HELPERS ---------------- */
function getCharacters() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return JSON.parse(saved);

    return [
        {
            id: "1",
            name: "John Doe",
            level: 7,
            race: "Human",
            species: "Human",
            class: "Bard",
            campaign: "Bane's Lair Campaign",
            avatar: "images/default-avatar.png"
        },
        {
            id: "2",
            name: "Dohn Roe",
            level: 1,
            race: "Orc",
            species: "Orc",
            class: "Barbarian",
            campaign: "",
            avatar: "images/default-avatar.png"
        }
    ];
}

function saveCharactersList(list) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

/* ---------------- HUB PAGE (character.html) ---------------- */
function renderCharacters() {
    const container = document.getElementById("character-list");
    const template = document.getElementById("character-card-template");
    if (!container || !template) return;

    const characters = getCharacters();
    container.innerHTML = "";

    if (characters.length === 0) {
        container.innerHTML = `<p class="characters-empty">You haven't created any characters yet. Click "Create a Character" below to get started!</p>`;
        return;
    }

    characters.forEach((char) => {
        const clone = template.content.cloneNode(true);

        const img = clone.querySelector(".character-avatar");
        img.src = char.avatar || "images/default-avatar.png";
        img.alt = `${char.name}'s portrait`;

        clone.querySelector(".character-name").textContent = char.name;
        const speciesName = char.species || char.race || "Unknown Species";
        const details = [`Level ${char.level || 1}`, speciesName, char.class || "Adventurer"];
        if (char.campaign) details.push(char.campaign);
        clone.querySelector(".character-meta").textContent = details.join(" | ");

        clone.querySelector(".character-view").href = `character-sheet.html?id=${encodeURIComponent(char.id)}`;
        clone.querySelector(".character-edit").href = `character-editor.html?id=${encodeURIComponent(char.id)}`;
        clone.querySelector(".character-delete").addEventListener("click", () => {
            deleteCharacter(char.id, char.name);
        });
        container.appendChild(clone);
    });
}

function deleteCharacter(id, name) {
    if (!confirm(`Are you sure you want to delete ${name}? This action cannot be undone.`)) return;
    const updated = getCharacters().filter((char) => char.id !== id);
    saveCharactersList(updated);
    renderCharacters();
}
/* ---------------- BUILDER & EDITOR PAGE ---------------- */
async function initCharacterBuilder() {
    const tabButtons = document.querySelectorAll(".builder-tab");
    if (!tabButtons.length) return; // Not on builder/editor page

    const params = new URLSearchParams(window.location.search);
    const editId = params.get("id");
    const existingChar = editId ? getCharacters().find((c) => c.id === editId) : null;

    if (existingChar) {
        const titleEl = document.getElementById("builder-page-title");
        if (titleEl) {
            titleEl.childNodes[0].nodeValue = "Character Editor ";
            titleEl.dataset.text = "Character Editor";
        }
        document.title = `Edit ${existingChar.name} · D&D: Visionary`;
    }

    // Builder State
    const state = {
        step: 1,
        selectedClass: existingChar?.class || "",
        baseScores: { STR: 8, DEX: 8, CON: 8, INT: 8, WIS: 8, CHA: 8, ...(existingChar?.baseScores || {}) },
        bgBonuses: { STR: 0, DEX: 0, CON: 0, INT: 0, WIS: 0, CHA: 0, ...(existingChar?.bgBonuses || {}) },
        asiMode: existingChar?.asiMode || "2-1"
    };

    const stepTitles = {
        1: "Step 1: Class",
        2: "Step 2: Background, Feats & Languages",
        3: "Step 3: Physical Features",
        4: "Step 4: Social Features",
        5: "Step 5: Ability Scores (Point Buy)"
    };

    function goToStep(stepNumber) {
        state.step = Math.max(1, Math.min(5, Number(stepNumber)));
        document.getElementById("builder-step-subtitle").textContent = stepTitles[state.step];

        tabButtons.forEach((btn) => {
            const isMatch = Number(btn.dataset.step) === state.step;
            btn.classList.toggle("active", isMatch);
            btn.setAttribute("aria-selected", String(isMatch));
        });

        document.querySelectorAll(".builder-panel").forEach((panel) => {
            panel.hidden = Number(panel.dataset.panel) !== state.step;
        });

        document.getElementById("btn-prev-step").hidden = state.step === 1;
        const nextBtn = document.getElementById("btn-next-step");
        nextBtn.textContent = state.step === 5 ? "Finish & Save" : "Next Step";
    }

    tabButtons.forEach((btn) => {
        btn.addEventListener("click", () => goToStep(btn.dataset.step));
    });

    document.getElementById("btn-prev-step").addEventListener("click", () => goToStep(state.step - 1));
    document.getElementById("btn-next-step").addEventListener("click", () => {
        if (state.step < 5) goToStep(state.step + 1);
        else handleSave();
    });

    // Populate Dropdowns
    populateSelect("char-background", DND_2024_BACKGROUNDS.map((b) => b.name));
    populateSelect("char-feat", DND_2024_ORIGIN_FEATS);
    populateSelect("char-human-feat", DND_2024_ORIGIN_FEATS);
    populateSelect("char-species", DND_2024_SPECIES);
    populateSelect("char-lang-1", DND_2024_LANGUAGES);
    populateSelect("char-lang-2", DND_2024_LANGUAGES);
    document.getElementById("char-lang-2").selectedIndex = 1;

    // Optional live 2024 API enrichment
    hydrateFrom2024API();

    // Background change updates recommended Origin Feat & Hint
    const bgSelect = document.getElementById("char-background");
    function syncBackgroundHint(autoSetFeat = true) {
        const bg = DND_2024_BACKGROUNDS.find((b) => b.name === bgSelect.value);
        if (!bg) return;
        document.getElementById("background-hint").textContent =
            `2024 Suggested Abilities: ${bg.abilities.join(", ")} | Skills: ${bg.skills} | Default Feat: ${bg.feat}`;
        if (autoSetFeat) {
            document.getElementById("char-feat").value = bg.feat;
        }
    }
    bgSelect.addEventListener("change", () => syncBackgroundHint(true));

    // Species change toggles Human's 2nd Origin Feat
    const speciesSelect = document.getElementById("char-species");
    function syncHumanFeatVisibility() {
        document.getElementById("human-feat-field").hidden = speciesSelect.value !== "Human";
    }
    speciesSelect.addEventListener("change", syncHumanFeatVisibility);

    // Avatar live preview
    const avatarInput = document.getElementById("char-avatar");
    avatarInput.addEventListener("input", () => {
        document.getElementById("builder-avatar-preview").src = avatarInput.value.trim() || "images/default-avatar.png";
    });

    // Render Class List (Step 1)
    const classSearchInput = document.getElementById("class-search");
    const builderSplit = document.querySelector(".builder-split");

    function renderClassList() {
        const query = classSearchInput.value.trim().toLowerCase();
        const listEl = document.getElementById("class-list");
        listEl.innerHTML = "";

        DND_2024_CLASSES
            .filter((cls) => cls.name.toLowerCase().includes(query))
            .forEach((cls) => {
                const btn = document.createElement("button");
                btn.type = "button";
                btn.className = "builder-option-btn" + (state.selectedClass === cls.name ? " selected" : "");
                btn.innerHTML = `<span>${cls.name}</span><span class="builder-option-chevron">&rsaquo;</span>`;
                btn.addEventListener("click", () => {
                    state.selectedClass = cls.name;
                    builderSplit?.classList.add("has-selection");
                    renderClassList();
                    renderClassDetail(cls);
                });
                listEl.appendChild(btn);
            });
    }

    function renderClassDetail(cls) {
        if (!cls) return;
        document.getElementById("class-detail-title").textContent = `${cls.name} (2024 Rules)`;
        document.getElementById("class-detail-desc").textContent = cls.desc;
        document.getElementById("class-detail-meta").innerHTML = `
            <li><strong>Hit Die:</strong> d${cls.hit_die}</li>
            <li><strong>Primary Ability:</strong> ${cls.primary}</li>
            <li><strong>Saving Throws:</strong> ${cls.saves.join(" &amp; ")}</li>
        `;
    }

    classSearchInput.addEventListener("input", renderClassList);

    // Render Point-Buy Grid (Step 5)
    function pointsSpent() {
        return ABILITIES.reduce((sum, ab) => sum + (POINT_COSTS[state.baseScores[ab]] ?? 0), 0);
    }

    function renderPointBuy() {
        const remaining = 27 - pointsSpent();
        document.getElementById("points-remaining").textContent = remaining;

        const grid = document.getElementById("ability-grid");
        grid.innerHTML = "";

        ABILITIES.forEach((ab) => {
            const base = state.baseScores[ab];
            const bonus = Number(state.bgBonuses[ab] || 0);
            const total = base + bonus;
            const mod = Math.floor((total - 10) / 2);
            const modStr = mod >= 0 ? `+${mod}` : `${mod}`;

            const nextCost = (POINT_COSTS[base + 1] ?? 99) - POINT_COSTS[base];
            const canInc = base < 15 && remaining >= nextCost;
            const canDec = base > 8;

            const box = document.createElement("div");
            box.className = "ability-box";
            box.innerHTML = `
                <div class="ability-name">${ab}</div>
                <div class="ability-total">${total}</div>
                <div class="ability-mod">${modStr}</div>
                <div class="ability-controls">
                    <button type="button" class="ability-step-btn" data-ab="${ab}" data-dir="-1" ${canDec ? "" : "disabled"}>-</button>
                    <span class="ability-base-val">${base}</span>
                    <button type="button" class="ability-step-btn" data-ab="${ab}" data-dir="1" ${canInc ? "" : "disabled"}>+</button>
                </div>
                <select class="input ability-bg-bonus" data-bonus-ab="${ab}" aria-label="${ab} Background Bonus">
                    <option value="0" ${bonus === 0 ? "selected" : ""}>BG +0</option>
                    <option value="1" ${bonus === 1 ? "selected" : ""}>BG +1</option>
                    <option value="2" ${bonus === 2 ? "selected" : ""} ${state.asiMode === "1-1-1" ? "disabled" : ""}>BG +2</option>
                </select>
            `;
            grid.appendChild(box);
        });

        grid.querySelectorAll(".ability-step-btn").forEach((btn) => {
            btn.addEventListener("click", () => {
                const ab = btn.dataset.ab;
                const dir = Number(btn.dataset.dir);
                state.baseScores[ab] += dir;
                renderPointBuy();
            });
        });

        grid.querySelectorAll(".ability-bg-bonus").forEach((sel) => {
            sel.addEventListener("change", () => {
                const ab = sel.dataset.bonusAb;
                const val = Number(sel.value);
                state.bgBonuses[ab] = val;
                enforceBackgroundBonusRules(ab);
                renderPointBuy();
            });
        });
    }

    function enforceBackgroundBonusRules(changedAb) {
        const maxBonus = state.asiMode === "2-1" ? 2 : 1;
        const maxTotal = 3;
        ABILITIES.forEach((ab) => {
            if (state.bgBonuses[ab] > maxBonus) state.bgBonuses[ab] = maxBonus;
        });
        let total = ABILITIES.reduce((s, ab) => s + state.bgBonuses[ab], 0);
        for (const ab of ABILITIES) {
            if (total <= maxTotal) break;
            if (ab !== changedAb && state.bgBonuses[ab] > 0) {
                const drop = Math.min(state.bgBonuses[ab], total - maxTotal);
                state.bgBonuses[ab] -= drop;
                total -= drop;
            }
        }
    }

    document.querySelectorAll('input[name="asi-mode"]').forEach((radio) => {
        radio.addEventListener("change", () => {
            state.asiMode = radio.value;
            state.bgBonuses = { STR: 0, DEX: 0, CON: 0, INT: 0, WIS: 0, CHA: 0 };
            renderPointBuy();
        });
    }); 
        document.getElementById("btn-reset-scores").addEventListener("click", () => {
        state.baseScores = { STR: 8, DEX: 8, CON: 8, INT: 8, WIS: 8, CHA: 8 };
        state.bgBonuses = { STR: 0, DEX: 0, CON: 0, INT: 0, WIS: 0, CHA: 0 };
        renderPointBuy();
    });

    // Pre-populate if Editing an existing character
    if (existingChar) {
        document.getElementById("char-name").value = existingChar.name || "";
        document.getElementById("char-level").value = existingChar.level || 1;
        document.getElementById("char-background").value = existingChar.background || "Acolyte";
        document.getElementById("char-feat").value = existingChar.feat || "Magic Initiate (Cleric)";
        if (existingChar.humanFeat) document.getElementById("char-human-feat").value = existingChar.humanFeat;
        if (existingChar.languages?.[0]) document.getElementById("char-lang-1").value = existingChar.languages[0];
        if (existingChar.languages?.[1]) document.getElementById("char-lang-2").value = existingChar.languages[1];
        document.getElementById("char-alignment").value = existingChar.alignment || "True Neutral";
        document.getElementById("char-lifestyle").value = existingChar.lifestyle || "Modest";
        document.getElementById("char-organizations").value = existingChar.organizations || "";
        document.getElementById("char-allies").value = existingChar.allies || "";
        document.getElementById("char-enemies").value = existingChar.enemies || "";
        document.getElementById("char-backstory").value = existingChar.backstory || "";

        document.getElementById("char-species").value = existingChar.species || existingChar.race || "Human";
        document.getElementById("char-gender").value = existingChar.gender || "";
        document.getElementById("char-age").value = existingChar.age || "";
        document.getElementById("char-height").value = existingChar.height || "";
        document.getElementById("char-weight").value = existingChar.weight || "";
        document.getElementById("char-hair").value = existingChar.hair || "";
        document.getElementById("char-skin").value = existingChar.skin || "";
        document.getElementById("char-eyes").value = existingChar.eyes || "";
        document.getElementById("char-avatar").value = existingChar.avatar || "images/default-avatar.png";
        document.getElementById("builder-avatar-preview").src = existingChar.avatar || "images/default-avatar.png";

        document.getElementById("char-traits").value = existingChar.traits || "";
        document.getElementById("char-ideals").value = existingChar.ideals || "";
        document.getElementById("char-bonds").value = existingChar.bonds || "";
        document.getElementById("char-flaws").value = existingChar.flaws || "";

        const modeRadio = document.querySelector(`input[name="asi-mode"][value="${state.asiMode}"]`);
        if (modeRadio) modeRadio.checked = true;
    }

    syncBackgroundHint(!existingChar);
    syncHumanFeatVisibility();
    renderClassList();
    renderClassDetail(DND_2024_CLASSES.find((c) => c.name === state.selectedClass) || DND_2024_CLASSES[0]);
    renderPointBuy();
    syncBackgroundHint(!existingChar);
    syncHumanFeatVisibility();
    renderClassList();
    if (state.selectedClass) {
        builderSplit?.classList.add("has-selection");
        renderClassDetail(DND_2024_CLASSES.find((c) => c.name === state.selectedClass));
    }
    renderPointBuy();
    goToStep(1);

    // Save Handler
    function handleSave() {
        const name = document.getElementById("char-name").value.trim() || "Unnamed Hero";
        const species = document.getElementById("char-species").value;
        const finalScores = {};
        ABILITIES.forEach((ab) => {
            finalScores[ab] = state.baseScores[ab] + Number(state.bgBonuses[ab] || 0);
        });

        const characterData = {
            id: existingChar ? existingChar.id : String(Date.now()),
            ruleset: "2024",
            name,
            level: Number(document.getElementById("char-level").value) || 1,
            class: state.selectedClass || "Barbarian",
            background: document.getElementById("char-background").value,
            feat: document.getElementById("char-feat").value,
            humanFeat: species === "Human" ? document.getElementById("char-human-feat").value : "",
            languages: [
                document.getElementById("char-lang-1").value,
                document.getElementById("char-lang-2").value
            ],
            alignment: document.getElementById("char-alignment").value,
            lifestyle: document.getElementById("char-lifestyle").value,
            organizations: document.getElementById("char-organizations").value.trim(),
            allies: document.getElementById("char-allies").value.trim(),
            enemies: document.getElementById("char-enemies").value.trim(),
            backstory: document.getElementById("char-backstory").value.trim(),
            species,
            race: species,
            gender: document.getElementById("char-gender").value.trim(),
            age: document.getElementById("char-age").value.trim(),
            height: document.getElementById("char-height").value.trim(),
            weight: document.getElementById("char-weight").value.trim(),
            hair: document.getElementById("char-hair").value.trim(),
            skin: document.getElementById("char-skin").value.trim(),
            eyes: document.getElementById("char-eyes").value.trim(),
            avatar: document.getElementById("char-avatar").value.trim() || "images/default-avatar.png",
            traits: document.getElementById("char-traits").value.trim(),
            ideals: document.getElementById("char-ideals").value.trim(),
            bonds: document.getElementById("char-bonds").value.trim(),
            flaws: document.getElementById("char-flaws").value.trim(),
            asiMode: state.asiMode,
            baseScores: state.baseScores,
            bgBonuses: state.bgBonuses,
            abilityScores: finalScores,
            campaign: existingChar?.campaign || ""
        };

        const list = getCharacters();
        if (existingChar) {
            const idx = list.findIndex((c) => c.id === existingChar.id);
            if (idx !== -1) list[idx] = characterData;
        } else {
            list.push(characterData);
        }

        saveCharactersList(list);
        window.location.href = "character.html";
    }

    document.getElementById("btn-save-character").addEventListener("click", handleSave);
}

function populateSelect(id, options) {
    const el = document.getElementById(id);
    if (!el) return;
    const current = el.value;
    el.innerHTML = options.map((opt) => `<option value="${opt}">${opt}</option>`).join("");
    if (current && options.includes(current)) el.value = current;
}

async function hydrateFrom2024API() {
    try {
        const res = await fetch(`${API_2024_BASE}/api/2024/languages`);
        if (!res.ok) return;
        const data = await res.json();
        if (Array.isArray(data.results) && data.results.length > 0) {
            const apiLangs = data.results.map((l) => l.name).filter((n) => n !== "Common");
            if (apiLangs.length) {
                populateSelect("char-lang-1", apiLangs);
                populateSelect("char-lang-2", apiLangs);
            }
        }
    } catch {
        // Fallback 2024 lists remain active automatically
    }
}

/* ---------------- CHARACTER SHEET VIEWER (character-sheet.html) ---------------- */
function renderCharacterSheet() {
    const sheetRoot = document.getElementById("character-sheet");
    if (!sheetRoot) return; // Not on character-sheet.html

    const params = new URLSearchParams(window.location.search);
    const charId = params.get("id");
    const char = charId ? getCharacters().find((c) => c.id === charId) : null;

    if (!char) {
        document.getElementById("sheet-not-found").hidden = false;
        return;
    }

    document.getElementById("sheet-content").hidden = false;
    document.title = `${char.name} · D&D: Visionary`;

    const editLink = document.getElementById("btn-sheet-edit");
    if (editLink) editLink.href = `character-editor.html?id=${encodeURIComponent(char.id)}`;

    // Hero Identity
    const avatarEl = document.getElementById("sheet-avatar");
    avatarEl.src = char.avatar || "images/default-avatar.png";
    avatarEl.alt = `${char.name}'s portrait`;

    document.getElementById("sheet-name").textContent = char.name;
    const species = char.species || char.race || "Unknown Species";
    const className = char.class || "Adventurer";
    const level = Number(char.level) || 1;
    const classInfo = DND_2024_CLASSES.find((c) => c.name === className);

    document.getElementById("sheet-subtitle").textContent =
        `Level ${level} ${species} ${className}${char.background ? ` · ${char.background}` : ""}`;

    const profBonus = Math.ceil(level / 4) + 1;
    const quickPills = [
        `<span>Proficiency: <strong>+${profBonus}</strong></span>`,
        `<span>Hit Die: <strong>d${classInfo ? classInfo.hit_die : 8}</strong></span>`,
        `<span>Alignment: <strong>${char.alignment || "True Neutral"}</strong></span>`,
        `<span>Lifestyle: <strong>${char.lifestyle || "Modest"}</strong></span>`
    ];
    if (char.campaign) {
        quickPills.push(`<span>Campaign: <strong>${char.campaign}</strong></span>`);
    }
    document.getElementById("sheet-quick-pills").innerHTML = quickPills
        .map((html) => `<div class="sheet-stat-pill">${html}</div>`)
        .join("");

    // Ability Scores
    const scores = char.abilityScores || { STR: 10, DEX: 10, CON: 10, INT: 10, WIS: 10, CHA: 10 };
    const fullAbilityNames = {
        STR: "Strength", DEX: "Dexterity", CON: "Constitution",
        INT: "Intelligence", WIS: "Wisdom", CHA: "Charisma"
    };

    document.getElementById("sheet-abilities").innerHTML = ABILITIES.map((ab) => {
        const total = Number(scores[ab] ?? 10);
        const mod = Math.floor((total - 10) / 2);
        const modStr = mod >= 0 ? `+${mod}` : `${mod}`;
        const isSaveProf = classInfo?.saves?.includes(fullAbilityNames[ab]);
        const saveVal = mod + (isSaveProf ? profBonus : 0);
        const saveStr = saveVal >= 0 ? `+${saveVal}` : `${saveVal}`;

        return `
            <div class="sheet-ability-card">
                <div class="sheet-ability-label">${ab}</div>
                <div class="sheet-ability-mod">${modStr}</div>
                <div class="sheet-ability-score">${total}</div>
                <div class="sheet-save-tag">Save ${saveStr}${isSaveProf ? " ★" : ""}</div>
            </div>
        `;
    }).join("");

    // Helper for Key-Value Lists
    const renderFacts = (elementId, pairs) => {
        const el = document.getElementById(elementId);
        el.innerHTML = pairs
            .map(([key, val]) => `<li><span class="sheet-fact-key">${key}</span><span class="sheet-fact-val">${val || "—"}</span></li>`)
            .join("");
    };

    const langList = Array.isArray(char.languages) && char.languages.length
        ? ["Common", ...char.languages.filter(Boolean)].join(", ")
        : "Common";

    const originRows = [
        ["Class", className],
        ["Primary Ability", classInfo?.primary || "—"],
        ["Saving Throws", classInfo?.saves?.join(", ") || "—"],
        ["Background", char.background || "—"],
        ["Origin Feat", char.feat || "—"]
    ];
    if (char.humanFeat) {
        originRows.push(["Human Bonus Feat", char.humanFeat]);
    }
    originRows.push(["Languages", langList]);
    renderFacts("sheet-origin-list", originRows);

    renderFacts("sheet-physical-list", [
        ["Species", species],
        ["Gender", char.gender],
        ["Age", char.age ? `${char.age} yrs` : "—"],
        ["Height", char.height],
        ["Weight", char.weight ? `${char.weight} lbs` : "—"],
        ["Hair", char.hair],
        ["Skin", char.skin],
        ["Eyes", char.eyes]
    ]);

    renderFacts("sheet-connections-list", [
        ["Organizations", char.organizations],
        ["Allies", char.allies],
        ["Enemies", char.enemies]
    ]);

    // Social Traits
    const socialFields = [
        ["Personality Traits", char.traits],
        ["Ideals", char.ideals],
        ["Bonds", char.bonds],
        ["Flaws", char.flaws]
    ];
    document.getElementById("sheet-social-blocks").innerHTML = socialFields
        .map(([label, text]) => `
            <div class="sheet-trait-block">
                <h3>${label}</h3>
                <p>${text || "None recorded."}</p>
            </div>
        `)
        .join("");

    // Backstory
    document.getElementById("sheet-backstory").textContent =
        char.backstory || "No backstory recorded yet.";
}

document.addEventListener("DOMContentLoaded", () => {
    renderCharacters();
    initCharacterBuilder();
    renderCharacterSheet();
});