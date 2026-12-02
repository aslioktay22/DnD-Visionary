let diceCount = 1;
let diceSides = 20;

// Change the number of dice
function changeCount(amount) {
    diceCount = diceCount + amount;

    if (diceCount < 1) {
        diceCount = 1;
    }

    if (diceCount > 20) {
        diceCount = 20;
    }

    document.getElementById("diceCount").textContent = diceCount;
}

// Select the type of dice
function selectDice(sides, button) {
    diceSides = sides;

    let buttons = document.querySelectorAll(".dice-types button");

    buttons.forEach(function(btn) {
        btn.classList.remove("selected");
    });

    button.classList.add("selected");
}

// Roll the dice
function rollDice() {
    let total = 0;
    let rolls = [];

    for (let i = 0; i < diceCount; i++) {
        let roll = Math.floor(Math.random() * diceSides) + 1;

        rolls.push(roll);
        total = total + roll;
    }

    document.getElementById("result").textContent = total;

    document.getElementById("rollDetails").textContent =
        diceCount + "d" + diceSides + " | Rolls: " + rolls.join(", ");
}
