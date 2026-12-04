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

    const name = document.createElement("span");
    name.textContent = person.name + (person.name === me ? " (you)" : "");

    const badge = document.createElement("span");
    badge.className = person.role === "DM" ? "role-badge role-dm" : "role-badge";
    badge.textContent = person.role;

    item.append(name, badge);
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