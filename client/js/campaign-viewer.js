// ===== Campaign viewer =====
const campaignId = new URLSearchParams(window.location.search).get("id")
                || sessionStorage.getItem("activeCampaign");
const campaign = getCampaign(campaignId);
const me = currentUser();

if (!me) {
  window.location.href = "index.html";        // not logged in
} else if (!campaign) {
  window.location.href = "campaign.html";     // campaign not found
} else {
  setUpViewer();
}

function setUpViewer() {
  // Remember it, so the pages inside the frames can find it too
  sessionStorage.setItem("activeCampaign", campaign.id);
  markPlayed(campaign.id);

  // Campaign name in the header, reflection and browser tab
  document.getElementById("campaign-name").textContent = campaign.name;
  document.getElementById("campaign-logo").dataset.text = campaign.name;
  document.title = `${campaign.name} · D&D: Visionary`;

  const isDM = campaign.dm === me;
  if (isDM) showSessionCode();

  setUpCharacter();
  renderParty();
  setUpPanel("party-panel", "party-toggle", "Party");
  setUpPanel("tool-panel", "tool-toggle", "Tools");
  setUpTools();
  setUpNotes();
  markFramesEmbedded();
}

// ----- Session code + Copy button (DM only) -----
function showSessionCode() {
  document.getElementById("session-code-text").textContent = campaign.code;
  document.getElementById("session-code-info").hidden = false;

  const copyButton = document.getElementById("copy-code");
  copyButton.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(campaign.code);
      copyButton.textContent = "Copied!";
    } catch (error) {
      copyButton.textContent = "Couldn't copy";
    }
    setTimeout(() => (copyButton.textContent = "Copy"), 1500);
  });
}

// ----- My Character: pick one of your characters for this campaign -----
function setUpCharacter() {
  const chooseBox = document.getElementById("character-choose");
  const chooseForm = document.getElementById("char-choose-form");
  const noneMessage = document.getElementById("char-none");
  const select = document.getElementById("char-select");
  const view = document.getElementById("character-view");

  const signed = n => (n >= 0 ? "+" : "") + n;

  // Use a character in this campaign (and remove the old one's token if switching)
  function useCharacter(characterId) {
    const previous = getCampaignCharacter(campaign.id, me);
    chooseCampaignCharacter(campaign.id, characterId);

    if (previous && previous.id !== characterId) {
      const mapKey = "battlemap-" + campaign.id;
      try {
        const map = JSON.parse(localStorage.getItem(mapKey));
        if (map && map.tokens) {
          map.tokens = map.tokens.filter(t => t.owner !== me);
          localStorage.setItem(mapKey, JSON.stringify(map));
        }
      } catch (error) {}
    }

    refresh();
    renderParty();
  }

  function showChooser() {
    const mine = getMyCharacters();
    select.replaceChildren();
    mine.forEach(c => {
      const option = document.createElement("option");
      option.value = c.id;
      option.textContent = `${c.name} (Lv ${c.level || 1} ${c.class || ""})`;
      select.append(option);
    });

    const current = getCampaignCharacter(campaign.id, me);
    if (current) select.value = current.id;

    chooseForm.hidden = mine.length === 0;
    noneMessage.hidden = mine.length > 0;
    view.hidden = true;
    chooseBox.hidden = false;
  }

  function showCharacter(character) {
    const avatar = document.getElementById("char-avatar");
    avatar.src = character.avatar || "images/default-avatar.png";
    avatar.alt = `${character.name}'s portrait`;

    document.getElementById("char-name-view").textContent = character.name;
    document.getElementById("char-sub-view").textContent =
      `Level ${character.level} ${character.species || character.race || ""} ${character.class || ""}`;
    document.getElementById("char-hp-view").textContent = `${character.hp}/${character.hpMax}`;
    document.getElementById("char-ac-view").textContent = character.ac;
    document.getElementById("char-init-view").textContent = signed(character.initiative);
    document.getElementById("char-sheet-link").href =
      `character-sheet.html?id=${encodeURIComponent(character.id)}`;

    chooseBox.hidden = true;
    view.hidden = false;
  }

  function refresh() {
    const character = getCampaignCharacter(campaign.id, me);
    if (character) showCharacter(character);
    else showChooser();
  }

  document.getElementById("char-choose-btn").addEventListener("click", () => {
    if (select.value) useCharacter(select.value);
  });

  document.getElementById("char-change").addEventListener("click", showChooser);

  // "+ New Character": remember to come back here after saving
  document.querySelectorAll(".char-create-link").forEach(link => {
    link.addEventListener("click", () => {
      sessionStorage.setItem("returnToCampaign", campaign.id);
    });
  });

  function changeHp(amount) {
    const character = getCampaignCharacter(campaign.id, me);
    if (!character) return;
    setCampaignHp(campaign.id, character.hp + amount);
    refresh();
  }

  document.getElementById("hp-down").addEventListener("click", () => changeHp(-1));
  document.getElementById("hp-up").addEventListener("click", () => changeHp(1));

  // Just came back from the Character Builder? Use the new character.
  const params = new URLSearchParams(window.location.search);
  const newCharacterId = params.get("newCharacter");
  if (newCharacterId && getCharacterById(newCharacterId)) {
    useCharacter(newCharacterId);
    // Clean up the address so a refresh doesn't do it again
    history.replaceState(null, "", `campaign-viewer.html?id=${encodeURIComponent(campaign.id)}`);
  } else {
    refresh();
  }
}

// ----- Party list: the DM first, then the players -----
function renderParty() {
  const list = document.getElementById("party-list");
  const people = [
    { name: campaign.dm, role: "DM" },
    ...campaign.members.map(name => ({ name, role: "Player" }))
  ];

  list.replaceChildren();
  people.forEach(person => {
    const item = document.createElement("li");

    const who = document.createElement("span");
    who.className = "party-who";
    who.textContent = person.name + (person.name === me ? " (you)" : "");

    const character = getCampaignCharacter(campaign.id, person.name);
    if (character && character.name) {
      const characterName = document.createElement("small");
      characterName.textContent = character.name;
      who.append(characterName);
    }

    const badge = document.createElement("span");
    badge.className = person.role === "DM" ? "role-badge role-dm" : "role-badge";
    badge.textContent = person.role;

    item.append(who, badge);
    list.append(item);
  });

  if (campaign.members.length === 0) {
    const empty = document.createElement("li");
    empty.className = "party-empty";
    empty.textContent = "No players yet. Share the session code!";
    list.append(empty);
  }
}

// ----- Collapsible side panels (remembers open/closed) -----
function setUpPanel(panelId, toggleId, label) {
  const panel = document.getElementById(panelId);
  const toggle = document.getElementById(toggleId);
  const storageKey = `viewer-${panelId}-collapsed`;

  function apply(collapsed) {
    panel.classList.toggle("collapsed", collapsed);
    toggle.setAttribute("aria-expanded", String(!collapsed));
    toggle.querySelector(".visually-hidden").textContent = (collapsed ? "Show " : "Hide ") + label;
    toggle.title = (collapsed ? "Show " : "Hide ") + label;
  }

  let startCollapsed = false;
  try { startCollapsed = localStorage.getItem(storageKey) === "true"; } catch (error) {}
  apply(startCollapsed);

  toggle.addEventListener("click", () => {
    const collapsed = !panel.classList.contains("collapsed");
    apply(collapsed);
    try { localStorage.setItem(storageKey, String(collapsed)); } catch (error) {}
  });
}

// ----- Tool tabs -----
function setUpTools() {
  const tabs = document.querySelectorAll(".tool-tab");
  const views = document.querySelectorAll("#tool-content [data-tool]:not(.tool-tab)");

  function showTool(tool) {
    tabs.forEach(tab => tab.setAttribute("aria-pressed", String(tab.dataset.tool === tool)));

    views.forEach(view => {
      const isThisTool = view.dataset.tool === tool;
      view.hidden = !isThisTool;
      // Load a tool's page the first time it's opened
      if (isThisTool && view.dataset.src && !view.getAttribute("src")) {
        view.src = view.dataset.src;
      }
    });
  }

  tabs.forEach(tab => tab.addEventListener("click", () => showTool(tab.dataset.tool)));
  showTool("tokens");
}

// ----- Private notes, saved per campaign and per user -----
function setUpNotes() {
  const textarea = document.getElementById("notes-text");
  const status = document.getElementById("notes-status");
  const notesKey = `notes-${campaign.id}-${me}`;
  let saveTimer;

  try { textarea.value = localStorage.getItem(notesKey) || ""; } catch (error) {}

  textarea.addEventListener("input", () => {
    status.textContent = "Saving…";
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      try {
        localStorage.setItem(notesKey, textarea.value);
        status.textContent = "Saved.";
      } catch (error) {
        status.textContent = "Couldn't save notes in this browser.";
      }
    }, 500);   // waits until you stop typing for half a second
  });
}

// ----- Tell the pages inside the frames they're embedded -----
function markFramesEmbedded() {
  document.querySelectorAll(".viewer iframe").forEach(frame => {
    function apply() {
      try {
        frame.contentDocument.documentElement.classList.add("in-viewer");
      } catch (error) {
        // only fails if the page isn't from our own site
      }
    }
    frame.addEventListener("load", apply);
    apply();
  });
}