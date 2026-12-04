// ===== My Campaigns page =====

const CAMPAIGN_PAGE = "campaign-viewer.html";

// Not logged in? Go to the login page
if (!currentUser()) {
  window.location.href = "index.html";
}

const list = document.getElementById("campaign-list");
const emptyState = document.getElementById("campaign-empty");
const newForm = document.getElementById("new-campaign-form");
const nameInput = document.getElementById("campaign-name");
const newMessage = document.getElementById("new-campaign-message");

// Small helper to make an element with a class and text
function el(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;   // textContent keeps typed names safe
  return element;
}

function formatDate(isoDate) {
  return new Date(isoDate).toLocaleDateString(undefined, {
    month: "short", day: "numeric", year: "numeric"
  });
}

function buildCard(campaign) {
  const isDM = campaign.dm === currentUser();
  const card = el("article", "card campaign-card");

  card.append(el("h2", "card-title", campaign.name));
  card.append(el("span", isDM ? "role-badge role-dm" : "role-badge",
                 isDM ? "Dungeon Master" : "Player"));

  const count = campaign.members.length;
  card.append(el("p", "campaign-meta",
    `${count} player${count === 1 ? "" : "s"} · Last played ${formatDate(campaign.lastPlayed)}`));

  // DMs see the session code so they can share it
  if (isDM) {
    const codeRow = el("div", "campaign-code");
    codeRow.append(el("span", null, "Session code:"), el("strong", null, campaign.code));

    const copyButton = el("button", "pill copy-btn", "Copy");
    copyButton.type = "button";
    copyButton.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(campaign.code);
        copyButton.textContent = "Copied!";
      } catch (error) {
        copyButton.textContent = "Couldn't copy";
      }
      setTimeout(() => (copyButton.textContent = "Copy"), 1500);
    });

    codeRow.append(copyButton);
    card.append(codeRow);
  }

  // Buttons
  const actions = el("div", "campaign-actions");

  const enter = el("a", "btn btn-yellow", "Enter");
  enter.href = `${CAMPAIGN_PAGE}?id=${encodeURIComponent(campaign.id)}`;
  enter.addEventListener("click", () => {
    markPlayed(campaign.id);
    sessionStorage.setItem("activeCampaign", campaign.id);
  });
  actions.append(enter);

  if (isDM) {
    const deleteButton = el("button", "btn btn-dark", "Delete");
    deleteButton.type = "button";
    deleteButton.addEventListener("click", () => {
      if (confirm(`Delete "${campaign.name}"? This can't be undone.`)) {
        deleteCampaign(campaign.id);
        renderCampaigns();
      }
    });
    actions.append(deleteButton);
  }

  card.append(actions);
  return card;
}

function renderCampaigns() {
  const campaigns = getMyCampaigns();
  list.replaceChildren();                       // clear old cards
  emptyState.hidden = campaigns.length > 0;
  campaigns.forEach(c => list.append(buildCard(c)));
}

newForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = nameInput.value.trim();

  if (!name) {
    newMessage.textContent = "Please give your campaign a name.";
    return;
  }

  const campaign = createCampaign(name);
  nameInput.value = "";
  newMessage.textContent = `"${campaign.name}" created! Share code ${campaign.code} with your players.`;
  renderCampaigns();
});

renderCampaigns();