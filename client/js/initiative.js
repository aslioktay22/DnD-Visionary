let characters = [];
let currentTurn = 0;
let round = 1;

function addCharacter() {
    const name = document.getElementById("characterName").value.trim();
    const score = document.getElementById("initiativeScore").value;

    if (name === "" || score === "") {
        alert("Enter a character name and initiative score.");
        return;
    }

    characters.push({
        name: name,
        score: Number(score)
    });

    characters.sort((a, b) => b.score - a.score);

    currentTurn = 0;
    round = 1;

    document.getElementById("characterName").value = "";
    document.getElementById("initiativeScore").value = "";

    displayCharacters();
}

function displayCharacters() {
    const list = document.getElementById("initiativeList");
    list.innerHTML = "";

    characters.forEach(function(character, index) {
        const item = document.createElement("li");

        item.textContent = character.name + " - " + character.score;

        if (index === currentTurn) {
            item.className = "active-turn";
        }

        const button = document.createElement("button");
        button.textContent = "Remove";
        button.onclick = function() {
            characters.splice(index, 1);
            currentTurn = 0;
            round = 1;
            displayCharacters();
        };

        item.appendChild(button);
        list.appendChild(item);
    });

    if (characters.length > 0) {
        document.getElementById("currentTurn").textContent =
            "Current Turn: " + characters[currentTurn].name;
    } else {
        document.getElementById("currentTurn").textContent =
            "Current Turn: None";
    }

    document.getElementById("roundNumber").textContent =
        "Round: " + round;
}

function nextTurn() {
    if (characters.length === 0) {
        return;
    }

    currentTurn++;

    if (currentTurn >= characters.length) {
        currentTurn = 0;
        round++;
    }

    displayCharacters();
}

function resetInitiative() {
    characters = [];
    currentTurn = 0;
    round = 1;
    displayCharacters();
}
