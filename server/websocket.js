const WebSocket = require("ws");

const server = new WebSocket.Server({ port: 8080 });

server.on("connection", function(socket) {
    console.log("Player connected.");

    socket.on("message", function(message) {
        server.clients.forEach(function(client) {
            if (client !== socket &&
                client.readyState === WebSocket.OPEN) {
                client.send(message.toString());
            }
        });
    });

    socket.on("close", function() {
        console.log("Player disconnected.");
    });
});

console.log("WebSocket server running on port 8080.");