const express = require('express');
const http = require('http');
const { Server } = require("socket.io");
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = process.env.PORT || 3000;

// Serve static files from the "public" directory
app.use(express.static(path.join(__dirname, 'public')));

// In-memory data store
const userRooms = new Map(); // socket.id -> room

io.on('connection', (socket) => {
    console.log(`User connected: ${socket.id}`);

    // Assign user to a default room on connection for demonstration
    const initialRoom = 'Geral';
    userRooms.set(socket.id, initialRoom);
    socket.join(initialRoom);

    socket.on('joinRoom', (roomName) => {
        // Leave the current room if any
        const currentRoom = userRooms.get(socket.id);
        if (currentRoom) {
            socket.leave(currentRoom);
        }

        // Join the new room
        socket.join(roomName);
        userRooms.set(socket.id, roomName);
        console.log(`User ${socket.id} joined room: ${roomName}`);
    });

    socket.on('disconnect', () => {
        console.log(`User disconnected: ${socket.id}`);
        userRooms.delete(socket.id);
    });
});

// Function to calculate and broadcast stats
function broadcastStats() {
    const totalUsers = io.sockets.sockets.size;
    const roomCounts = {};
    
    // Count users in each room
    for (const room of userRooms.values()) {
        roomCounts[room] = (roomCounts[room] || 0) + 1;
    }

    let topRooms = { names: ['N/A'], userCount: 0 };

    if (Object.keys(roomCounts).length > 0) {
        const maxUsers = Math.max(...Object.values(roomCounts));
        const topRoomNames = Object.keys(roomCounts).filter(room => roomCounts[room] === maxUsers);
        topRooms = { names: topRoomNames, userCount: maxUsers };
    }

    const stats = {
        totalUsers,
        topRoom: topRooms,
    };

    io.emit('statsUpdate', stats);
}

// Broadcast stats every second
setInterval(broadcastStats, 1000);

server.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});