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