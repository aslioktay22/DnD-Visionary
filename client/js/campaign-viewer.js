const campaignId = new URLSearchParams(window.location.search).get("id")
                || sessionStorage.getItem("activeCampaign");
const campaign = getCampaign(campaignId);

if (!currentUser()) {
  window.location.href = "index.html";          // not logged in
} else if (!campaign) {
  window.location.href = "campaign.html";       // campaign not found
} else {
  sessionStorage.setItem("activeCampaign", campaign.id);

  document.getElementById("campaign-name").textContent = campaign.name;
  document.getElementById("campaign-logo").dataset.text = campaign.name;
  document.title = `${campaign.name} · D&D: Visionary`;

  // Only the DM sees the session code
  if (campaign.dm === currentUser()) {
    document.getElementById("session-code-text").textContent = campaign.code;
    document.getElementById("session-code-info").hidden = false;
  }
}