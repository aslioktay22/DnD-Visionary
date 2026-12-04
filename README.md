# D&D: Visionary

A web app for running Dungeons & Dragons campaigns. Dungeon Masters can host campaigns and share a session code, and players can join, set up their character, roll dice, track initiative and move tokens on a battlemap, all in the browser.

> 🎓 **Status:** Course prototype (Intro to Software Engineering, Fall 2026). Data is saved in your browser, so it doesn't sync between devices yet. See [Known limitations](#known-limitations).

---

## Features

- **Accounts**: sign up and log in (separate Login and Sign Up pages)
- **Dashboard**: host a session, join one with a session code, or manage your characters
- **Campaigns**
  - Create campaigns as the Dungeon Master, each with its own session code (e.g. `7KQ-M2X-YB4`)
  - Join a campaign by entering its code on the Dashboard
  - See your campaigns with your role (DM or Player), player count and last played date
- **Campaign viewer**
  - Party panel: session code (DM only), your character's stats (editable) and the party list
  - Tools drawer with tabs: Tokens, Dice, Initiative and private Notes
  - Both side panels collapse to give the map more room
- **Battlemap**
  - Add named, color-coded tokens that snap to the grid
  - Drag to move, double-click to remove, or use the keyboard (arrow keys / Delete)
  - Upload your own map image and toggle the grid
  - Saved separately for each campaign
- **Dice roller**: roll d4–d20 with any number of dice
- **Initiative tracker**: add combatants, track turn order and rounds
- **D&Database**: browse and search D&D 5e rules content (spells, monsters, classes, items and more), powered by the [D&D 5e API](https://www.dnd5eapi.co/)
- **Feedback**: a feedback form on every page, sent to the team through Google Forms

## Tech Stack

| Part | Tools |
| --- | --- |
| Front end | HTML, CSS, JavaScript (no frameworks) |
| Data storage | Browser `localStorage` / `sessionStorage` (prototype) |
| Rules data | [D&D 5e API](https://www.dnd5eapi.co/) (SRD content) |
| Feedback | Google Forms |
| Planned | Node.js back end, SQL database |

## Project Structure

```
DnD-Visionary/
├── client/                  # The website
│   ├── index.html           # Log in
│   ├── register.html        # Sign up
│   ├── main.html            # Dashboard
│   ├── campaign.html        # My Campaigns
│   ├── campaign-viewer.html # Inside a campaign
│   ├── battlemap.html       # Battlemap (also shown inside the viewer)
│   ├── dice.html            # Dice roller
│   ├── initiative-*.html    # Initiative tracker
│   ├── database.html        # D&Database
│   ├── feedback.html        # Feedback form
│   ├── css/style.css        # One stylesheet for the whole site
│   ├── js/                  # One script per page and shared campaign-data.js
│   └── images/
├── server/                  # Back end (in progress)
└── docs/                    # SRS and other documents (currently empty)
```

## Getting Started

No installation is needed. It runs entirely in the browser.

1. **Clone the repo**
   ```bash
   git clone https://github.com/aslioktay22/DnD-Visionary.git
   ```
2. **Open it in [VS Code](https://code.visualstudio.com/)** and install the **Live Server** extension.
3. **Right-click `client/index.html` → Open with Live Server.**

> Use Live Server rather than double-clicking the file: some features (like the campaign viewer's embedded pages) need to run from a local server.

**Demo account:** create your own account on the Sign Up page.

**Try the multiplayer flow:** log in, create a campaign and copy its code, log out, sign up as a second user, then paste the code into **Join Session** on the Dashboard.

## Known Limitations

- **Data stays in one browser.** Accounts, campaigns and maps are saved in `localStorage`, so they don't sync between devices or browsers, and clearing your browser data removes them. Players can only join campaigns created in the same browser.
- **Not secure for real use.** Passwords are stored in the browser without encryption. Don't reuse real passwords.

## Roadmap

- A real back end (Node.js + SQL) so accounts and campaigns work across devices
- Secure logins with hashed passwords

## Team

| Name | Role |
| ---- | ---- |
| Asli Oktay | Project Lead · Front End & Back End (UI, site-wide styling, campaigns, database connection) |
| Erin Gullickson | Front End (layout, navigation, styling) |
| Nikolai Jalowiec | Back End (API & endpoints, additional documentation) |
| Ava Edwards | Front End (character pages) |
| Jacob Roberts | Back End (real-time features) |

## Feedback

Found a bug or have an idea? Use the **Send feedback** link at the bottom of respective pages.

## Acknowledgments

Rules and spell data come from the [D&D 5e API](https://www.dnd5eapi.co/), which uses content from the 5th Edition System Reference Document (SRD).

> Dungeons & Dragons is a trademark of Wizards of the Coast. This is an unofficial student project and is not affiliated with Wizards of the Coast.
