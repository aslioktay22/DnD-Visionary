// ===== Campaign data =====
// Prototype: saved in this browser's localStorage.
// Later, only the inside of these functions needs to change for a real server.

const CAMPAIGNS_KEY = "campaigns";

function loadCampaigns() {
  try {
    return JSON.parse(localStorage.getItem(CAMPAIGNS_KEY)) || [];
  } catch (error) {
    return [];
  }
}

function saveCampaigns(campaigns) {
  localStorage.setItem(CAMPAIGNS_KEY, JSON.stringify(campaigns));
}

function currentUser() {
  return sessionStorage.getItem("loggedInUser");
}

// Makes a code like 7KQ-M2X-YB4 (skips confusing characters like 0/O and 1/I)
function makeSessionCode(campaigns) {
  const chars = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  let code;
  do {
    let raw = "";
    for (let i = 0; i < 9; i++) {
      raw += chars[Math.floor(Math.random() * chars.length)];
    }
    code = raw.match(/.{3}/g).join("-");
  } while (campaigns.some(c => c.code === code));   // never repeat a code
  return code;
}

// Campaigns I host or joined, most recently played first
function getMyCampaigns() {
  const me = currentUser();
  return loadCampaigns()
    .filter(c => c.dm === me || c.members.includes(me))
    .sort((a, b) => b.lastPlayed.localeCompare(a.lastPlayed));
}

function getCampaign(id) {
  return loadCampaigns().find(c => c.id === id) || null;
}

function createCampaign(name) {
  const campaigns = loadCampaigns();
  const now = new Date().toISOString();
  const campaign = {
    id: "c-" + Date.now(),
    name: name,
    dm: currentUser(),
    members: [],            // players who joined (not the DM)
    code: makeSessionCode(campaigns),
    createdAt: now,
    lastPlayed: now
  };
  campaigns.push(campaign);
  saveCampaigns(campaigns);
  return campaign;
}

// Returns { campaign } if it worked, or { error } if not
function joinByCode(code) {
  const me = currentUser();
  const campaigns = loadCampaigns();
  const campaign = campaigns.find(c => c.code === code.trim().toUpperCase());

  if (!campaign) {
    return { error: "No campaign found with that code. Check it and try again." };
  }
  if (campaign.dm !== me && !campaign.members.includes(me)) {
    campaign.members.push(me);
    saveCampaigns(campaigns);
  }
  return { campaign };
}

// Only the DM can delete their campaign
function deleteCampaign(id) {
  const me = currentUser();
  saveCampaigns(loadCampaigns().filter(c => !(c.id === id && c.dm === me)));
}

// Update "Last played" when someone enters
function markPlayed(id) {
  const campaigns = loadCampaigns();
  const campaign = campaigns.find(c => c.id === id);
  if (campaign) {
    campaign.lastPlayed = new Date().toISOString();
    saveCampaigns(campaigns);
  }
}

// ----- Each player's character inside a campaign -----
function getCampaignCharacter(campaignId, username) {
  const campaign = getCampaign(campaignId);
  if (!campaign || !campaign.characters) return null;
  return campaign.characters[username] || null;
}

function saveCampaignCharacter(campaignId, character) {
  const campaigns = loadCampaigns();
  const campaign = campaigns.find(c => c.id === campaignId);
  if (!campaign) return false;

  if (!campaign.characters) campaign.characters = {};
  campaign.characters[currentUser()] = character;
  saveCampaigns(campaigns);
  return true;
}