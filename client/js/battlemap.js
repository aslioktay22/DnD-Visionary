const map = document.getElementById("battlemap");
const upload = document.getElementById("mapUpload");
const grid = document.getElementById("grid");
const log = document.getElementById("actionLog");

let tokenCount = 0;

// Update action log
function addLog(message) {
    const entry = document.createElement("p");
    entry.textContent = message;
    log.appendChild(entry);
    log.scrollTop = log.scrollHeight;
}

// Upload map
document.getElementById("uploadButton").onclick = function() {
    upload.click();
};

upload.onchange = function() {
    const file = upload.files[0];

    if (file) {
        const reader = new FileReader();

        reader.onload = function(event) {
            map.style.backgroundImage =
                "url('" + event.target.result + "')";
            addLog("Map uploaded.");
        };

        reader.readAsDataURL(file);
    }
};

// Toggle grid
document.getElementById("gridButton").onclick = function() {
    grid.hidden = !grid.hidden;
};

// Add player token
document.getElementById("tokenButton").onclick = function() {
    tokenCount++;

    const token = document.createElement("div");
    token.className = "token";
    token.textContent = "P" + tokenCount;
    token.style.left = "20px";
    token.style.top = "20px";

    map.appendChild(token);
    addLog(token.textContent + " added.");

    // Move token
    token.onpointerdown = function(event) {
        token.setPointerCapture(event.pointerId);

        const offsetX = event.clientX - token.offsetLeft;
        const offsetY = event.clientY - token.offsetTop;

        token.onpointermove = function(event) {
            let x = event.clientX - offsetX;
            let y = event.clientY - offsetY;

            x = Math.max(0, Math.min(x, map.clientWidth - token.offsetWidth));
            y = Math.max(0, Math.min(y, map.clientHeight - token.offsetHeight));

            token.style.left = x + "px";
            token.style.top = y + "px";
        };

        token.onpointerup = function() {
            token.onpointermove = null;
            addLog(token.textContent + " moved.");
        };

        token.onpointercancel = function() {
            token.onpointermove = null;
        };
    };
};

// Clear tokens
document.getElementById("clearButton").onclick = function() {
    map.querySelectorAll(".token").forEach(function(token) {
        token.remove();
    });

    tokenCount = 0;
    addLog("All tokens cleared.");
};
