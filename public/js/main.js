const socket = io();

// Get DOM elements
const totalUsersEl = document.getElementById('total-users');
const topRoomNameEl = document.getElementById('top-room-name');
const topRoomUsersEl = document.getElementById('top-room-users');
const currentRoomEl = document.getElementById('current-room');

// Listen for stats updates from the server
socket.on('statsUpdate', (stats) => {
    totalUsersEl.textContent = stats.totalUsers;
    
    if (stats.topRoom && stats.topRoom.names.length > 0) {
        topRoomNameEl.textContent = stats.topRoom.names.join(', ');
        topRoomUsersEl.textContent = stats.topRoom.userCount;
    } else {
        topRoomNameEl.textContent = 'N/A';
        topRoomUsersEl.textContent = '0';
    }
});

// Function to join a room
function joinRoom(roomName) {
    socket.emit('joinRoom', roomName);
    currentRoomEl.textContent = roomName;
}

// Set the initial room display
socket.on('connect', () => {
    // The server assigns a default room, so we can reflect that.
    // We'll just set it to 'Geral' on the client side for simplicity.
    currentRoomEl.textContent = 'Geral';
});