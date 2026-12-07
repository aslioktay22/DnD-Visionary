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

// ===== Characters (from the Character Builder) =====
const CHARACTERS_KEY = "dnd_characters";

// Hit die per class (2024 rules); every other class uses d8
const HIT_DIE = { Barbarian: 12, Fighter: 10, Paladin: 10, Ranger: 10, Sorcerer: 6, Wizard: 6 };

function getAllCharacters() {
  try {
    return JSON.parse(localStorage.getItem(CHARACTERS_KEY)) || [];
  } catch (error) {
    return [];
  }
}

// Characters that belong to the logged-in user
function getMyCharacters() {
  const me = currentUser();
  return getAllCharacters().filter(c => !c.owner || c.owner === me);
}

function getCharacterById(id) {
  return getAllCharacters().find(c => c.id === id) || null;
}

function abilityModifier(score) {
  return Math.floor((Number(score ?? 10) - 10) / 2);
}

// HP, AC and Initiative worked out from the character's class and scores
function characterStats(character) {
  const scores = character.abilityScores || {};
  const level = Math.max(1, Number(character.level) || 1);
  const conMod = abilityModifier(scores.CON);
  const dexMod = abilityModifier(scores.DEX);
  const hitDie = HIT_DIE[character.class] || 8;

  // Level 1: full hit die + CON. Each level after: average roll + CON (at least 1)
  const perLevel = Math.max(1, Math.floor(hitDie / 2) + 1 + conMod);
  const hpMax = Math.max(1, hitDie + conMod) + (level - 1) * perLevel;

  return { level, hpMax, ac: 10 + dexMod, initiative: dexMod };
}

// ===== Which character each player uses in a campaign =====
// The campaign only stores { characterId, hp }. Everything else comes from the character.
function getCampaignCharacter(campaignId, username) {
  const campaign = getCampaign(campaignId);
  const entry = campaign && campaign.characters && campaign.characters[username];
  if (!entry || !entry.characterId) return null;

  const character = getCharacterById(entry.characterId);
  if (!character) return null;               // the character was deleted

  const stats = characterStats(character);
  const hp = Math.min(entry.hp ?? stats.hpMax, stats.hpMax);
  return { ...character, ...stats, hp };
}

function chooseCampaignCharacter(campaignId, characterId) {
  const character = getCharacterById(characterId);
  if (!character) return false;

  const campaigns = loadCampaigns();
  const campaign = campaigns.find(c => c.id === campaignId);
  if (!campaign) return false;

  if (!campaign.characters) campaign.characters = {};
  campaign.characters[currentUser()] = {
    characterId: characterId,
    hp: characterStats(character).hpMax      // start at full health
  };
  saveCampaigns(campaigns);
  return true;
}

// Change current HP (for damage and healing)
function setCampaignHp(campaignId, hp) {
  const campaigns = loadCampaigns();
  const campaign = campaigns.find(c => c.id === campaignId);
  const entry = campaign && campaign.characters && campaign.characters[currentUser()];
  if (!entry) return;

  const character = getCharacterById(entry.characterId);
  const hpMax = character ? characterStats(character).hpMax : hp;
  entry.hp = Math.max(0, Math.min(hp, hpMax));
  saveCampaigns(campaigns);
}