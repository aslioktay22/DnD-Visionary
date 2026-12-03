const socket = new WebSocket("ws://localhost:8080");

socket.onopen = function() {
    console.log("Connected to WebSocket server.");
};

socket.onclose = function() {
    console.log("Disconnected from WebSocket server.");
};

function sendUpdate(data) {
    if (socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify(data));
    }
}