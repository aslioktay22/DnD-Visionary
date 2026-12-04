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

// ----- My Character: view + edit, saved per campaign -----
function setUpCharacter() {
  const view = document.getElementById("character-view");
  const form = document.getElementById("character-form");
  const editButton = document.getElementById("char-edit");
  const cancelButton = document.getElementById("char-cancel");

  const inputs = {
    name: document.getElementById("char-name"),
    initiative: document.getElementById("char-init"),
    ac: document.getElementById("char-ac"),
    hp: document.getElementById("char-hp"),
    hpMax: document.getElementById("char-hp-max"),
    description: document.getElementById("char-desc")
  };

  const blank = { name: "", initiative: 0, ac: 10, hp: 10, hpMax: 10, description: "" };

  function myCharacter() {
    return getCampaignCharacter(campaign.id, me) || blank;
  }

  function showView() {
    const character = myCharacter();
    document.getElementById("char-name-view").textContent = character.name || "No character yet";
    document.getElementById("char-init-view").textContent = character.initiative;
    document.getElementById("char-hp-view").textContent = `${character.hp}/${character.hpMax}`;
    document.getElementById("char-ac-view").textContent = character.ac;
    document.getElementById("char-desc-view").textContent = character.description || "—";
    form.hidden = true;
    view.hidden = false;
  }

  editButton.addEventListener("click", () => {
    const character = myCharacter();
    Object.keys(inputs).forEach(key => (inputs[key].value = character[key]));
    view.hidden = true;
    form.hidden = false;
    inputs.name.focus();
  });

  cancelButton.addEventListener("click", () => {
    showView();
    editButton.focus();
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const number = (input, fallback) => {
      const value = Number(input.value);
      return Number.isFinite(value) && input.value !== "" ? value : fallback;
    };

    const hpMax = Math.max(1, number(inputs.hpMax, 10));
    const character = {
      name: inputs.name.value.trim(),
      initiative: number(inputs.initiative, 0),
      ac: Math.max(0, number(inputs.ac, 10)),
      hp: Math.max(0, number(inputs.hp, hpMax)),
      hpMax: hpMax,
      description: inputs.description.value.trim()
    };

    saveCampaignCharacter(campaign.id, character);
    showView();
    renderParty();          // party list shows the new name
    editButton.focus();
  });

  showView();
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