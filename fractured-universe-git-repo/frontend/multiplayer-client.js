// ==================== CLIENT-SIDE MULTIPLAYER CONNECTION ====================
// Add this to your index.html <script> section
// Replace the local GameServer with this WebSocket client

class MultiplayerClient {
    constructor() {
        this.ws = null;
        this.connected = false;
        this.token = null;
        this.serverUrl = 'ws://localhost:3000'; // Change to your server URL in production
        this.reconnectAttempts = 0;
        this.maxReconnectAttempts = 5;
        this.reconnectDelay = 3000;
        this.messageQueue = [];
        this.eventHandlers = new Map();
    }
    
    // Connect to the multiplayer server
    connect(token) {
        return new Promise((resolve, reject) => {
            this.token = token;
            
            console.log('🔌 Connecting to multiplayer server...');
            
            this.ws = new WebSocket(this.serverUrl);
            
            this.ws.onopen = () => {
                console.log('✅ Connected to server');
                this.connected = true;
                this.reconnectAttempts = 0;
                
                // Authenticate
                this.send({
                    type: 'auth',
                    token: token
                });
            };
            
            this.ws.onmessage = (event) => {
                try {
                    const data = JSON.parse(event.data);
                    this.handleServerMessage(data);
                    
                    if (data.type === 'auth_success') {
                        resolve(data.data);
                    }
                } catch (error) {
                    console.error('Error parsing server message:', error);
                }
            };
            
            this.ws.onclose = () => {
                console.log('🔌 Disconnected from server');
                this.connected = false;
                
                // Attempt to reconnect
                if (this.reconnectAttempts < this.maxReconnectAttempts) {
                    this.reconnectAttempts++;
                    console.log(`🔄 Reconnecting in ${this.reconnectDelay/1000}s... (Attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
                    setTimeout(() => this.connect(this.token), this.reconnectDelay);
                } else {
                    this.emit('connection_lost');
                    alert('Lost connection to server. Please refresh the page.');
                }
            };
            
            this.ws.onerror = (error) => {
                console.error('❌ WebSocket error:', error);
                reject(error);
            };
        });
    }
    
    // Send message to server
    send(data) {
        if (this.connected && this.ws.readyState === WebSocket.OPEN) {
            this.ws.send(JSON.stringify(data));
        } else {
            // Queue message for when connection is restored
            this.messageQueue.push(data);
        }
    }
    
    // Handle incoming server messages
    handleServerMessage(data) {
        switch(data.type) {
            case 'auth_success':
                console.log('✅ Authenticated with server');
                console.log(`👥 Total players online: ${data.data.serverInfo.totalPlayers}`);
                
                // Process queued messages
                while (this.messageQueue.length > 0) {
                    this.send(this.messageQueue.shift());
                }
                break;
                
            case 'player_joined':
                console.log(`👤 ${data.username} joined the server`);
                this.showNotification(`${data.username} joined the game`, 'info');
                this.emit('player_joined', data);
                break;
                
            case 'player_left':
                console.log(`👤 ${data.username} left the server`);
                this.emit('player_left', data);
                break;
                
            case 'chat_message':
                this.emit('chat_message', data.data);
                if (typeof addChatMessage === 'function') {
                    addChatMessage(data.data.channel, data.data.sender, data.data.message);
                }
                break;
                
            case 'effect_applied':
                console.log('⚡ Effect applied to you:', data.effect);
                this.showNotification(`${data.effect.appliedBy} used ${data.effect.artifactName} on you!`, 'danger');
                
                // Update local game state
                if (typeof gameState !== 'undefined') {
                    if (!gameState.activeEffects) gameState.activeEffects = [];
                    gameState.activeEffects.push(data.effect);
                    if (typeof updateEffectsUI === 'function') {
                        updateEffectsUI();
                    }
                }
                break;
                
            case 'effect_expired':
                console.log('⏰ Effect expired:', data.effect);
                this.showNotification(`${data.effect.artifactName} effect has worn off`, 'info');
                this.emit('effect_expired', data.effect);
                break;
                
            case 'artifact_used':
                console.log('✅ Artifact used successfully');
                this.showNotification(`Successfully used artifact on ${data.target}!`, 'success');
                break;
                
            case 'research_completed':
                console.log('🔬 Research completed:', data.research);
                this.showNotification(`Research completed: ${data.research}`, 'success');
                this.emit('research_completed', data.research);
                break;
                
            case 'server_stats':
                this.emit('server_stats', data.data);
                this.updateServerStatsUI(data.data);
                break;
                
            case 'online_players':
                this.emit('online_players', data.players);
                break;
                
            case 'server_info':
                this.emit('server_info', data.data);
                break;
                
            case 'game_event':
                this.emit('game_event', data);
                if (data.event === 'artifact_deployed') {
                    this.showNotification(`${data.source} deployed ${data.artifact} on ${data.target}!`, 'warning');
                }
                break;
                
            case 'server_shutdown':
                alert(data.message);
                break;
                
            case 'error':
                console.error('Server error:', data.message);
                this.showNotification(data.message, 'danger');
                break;
        }
    }
    
    // Send game state update to server
    updateGameState(gameState) {
        this.send({
            type: 'state_update',
            state: gameState
        });
    }
    
    // Send chat message
    sendChatMessage(channel, message) {
        this.send({
            type: 'chat',
            channel: channel,
            message: message
        });
    }
    
    // Use artifact on another player
    useArtifact(targetUsername, artifactId) {
        this.send({
            type: 'use_artifact',
            target: targetUsername,
            artifactId: artifactId
        });
    }
    
    // Request list of online players
    getOnlinePlayers() {
        this.send({
            type: 'get_online_players'
        });
    }
    
    // Request server information
    getServerInfo() {
        this.send({
            type: 'get_server_info'
        });
    }
    
    // Event system
    on(event, handler) {
        if (!this.eventHandlers.has(event)) {
            this.eventHandlers.set(event, []);
        }
        this.eventHandlers.get(event).push(handler);
    }
    
    emit(event, data) {
        if (this.eventHandlers.has(event)) {
            this.eventHandlers.get(event).forEach(handler => handler(data));
        }
    }
    
    // Show notification to user
    showNotification(message, type = 'info') {
        if (typeof addNotification === 'function') {
            addNotification(message, type);
        } else {
            console.log(`[${type.toUpperCase()}] ${message}`);
        }
    }
    
    // Update server stats UI
    updateServerStatsUI(stats) {
        const element = document.getElementById('serverStats');
        if (element) {
            element.innerHTML = `
                <div style="font-size: 11px; color: var(--text-secondary); margin-top: 8px;">
                    <div>🌐 ${stats.region}</div>
                    <div>👥 ${stats.totalPlayers} / ${stats.maxPlayers} players</div>
                    <div>📊 Load: ${stats.serverLoad.toFixed(1)}%</div>
                    <div>⏰ Uptime: ${this.formatUptime(stats.uptime)}</div>
                </div>
            `;
        }
    }
    
    // Format uptime
    formatUptime(ms) {
        const seconds = Math.floor(ms / 1000);
        const minutes = Math.floor(seconds / 60);
        const hours = Math.floor(minutes / 60);
        const days = Math.floor(hours / 24);
        
        if (days > 0) return `${days}d ${hours % 24}h`;
        if (hours > 0) return `${hours}h ${minutes % 60}m`;
        if (minutes > 0) return `${minutes}m ${seconds % 60}s`;
        return `${seconds}s`;
    }
    
    // Disconnect from server
    disconnect() {
        if (this.ws) {
            this.connected = false;
            this.ws.close();
        }
    }
}

// ==================== INITIALIZE MULTIPLAYER ====================

// Create multiplayer client instance
const multiplayerClient = new MultiplayerClient();

// Modified login function to connect to multiplayer server
async function handleLoginMultiplayer(event) {
    event.preventDefault();
    
    const username = document.getElementById('loginUsername').value.trim();
    const password = document.getElementById('loginPassword').value;
    
    try {
        // Login via HTTP API
        const response = await fetch('http://localhost:3000/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            showError('loginError', data.error);
            return;
        }
        
        // Store user data
        currentUser = data.user;
        currentUser.username = username;
        
        // Connect to multiplayer server via WebSocket
        const serverData = await multiplayerClient.connect(data.token);
        
        // Load game state from server
        gameState = serverData.gameState;
        
        // Initialize game
        initializeGame();
        
        console.log('✅ Connected to multiplayer server');
        console.log(`👥 ${serverData.serverInfo.totalPlayers} players online`);
        
    } catch (error) {
        console.error('Login error:', error);
        showError('loginError', 'Failed to connect to server');
    }
}

// Modified registration function
async function handleRegisterMultiplayer(event) {
    event.preventDefault();
    
    const username = document.getElementById('registerUsername').value.trim();
    const email = document.getElementById('registerEmail').value.trim();
    const password = document.getElementById('registerPassword').value;
    const passwordConfirm = document.getElementById('registerPasswordConfirm').value;
    const race = document.getElementById('registerRace').value;
    
    if (password !== passwordConfirm) {
        showError('registerError', 'Passwords do not match.');
        return;
    }
    
    if (!race) {
        showError('registerError', 'Please select a race.');
        return;
    }
    
    try {
        // Register via HTTP API
        const response = await fetch('http://localhost:3000/api/auth/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, email, password, race })
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            showError('registerError', data.error);
            return;
        }
        
        // Store user data
        currentUser = data.user;
        currentUser.username = username;
        
        // Connect to multiplayer server
        const serverData = await multiplayerClient.connect(data.token);
        
        // Load game state from server
        gameState = serverData.gameState;
        
        // Initialize game
        initializeGame();
        
        console.log('✅ Account created and connected to server');
        
    } catch (error) {
        console.error('Registration error:', error);
        showError('registerError', 'Failed to connect to server');
    }
}

// Auto-save game state to server every 30 seconds
setInterval(() => {
    if (multiplayerClient.connected && typeof gameState !== 'undefined') {
        multiplayerClient.updateGameState(gameState);
    }
}, 30000);

// Modified chat send function
function sendChatMessageMultiplayer() {
    const input = document.getElementById('chatInput');
    const message = input.value.trim();
    
    if (!message) return;
    
    // Send to server
    multiplayerClient.sendChatMessage(currentChatChannel, message);
    
    input.value = '';
}

// Modified artifact use function
function useArtifactOnPlayerMultiplayer(artifactId, targetUsername) {
    const artifact = ARTIFACTS[artifactId];
    if (!artifact) return false;
    
    // Check if player has the artifact
    const inventoryItem = gameState.inventory.artifacts.find(a => a.id === artifactId);
    if (!inventoryItem || inventoryItem.quantity < 1) {
        addNotification('You do not have this artifact!', 'danger');
        return false;
    }
    
    // Remove from inventory
    inventoryItem.quantity--;
    if (inventoryItem.quantity === 0) {
        gameState.inventory.artifacts = gameState.inventory.artifacts.filter(a => a.id !== artifactId);
    }
    
    // Send to server
    multiplayerClient.useArtifact(targetUsername, artifactId);
    
    updateInventoryUI();
    return true;
}

// Get list of online players for targeting
function showOnlinePlayersForArtifact(artifactId) {
    multiplayerClient.getOnlinePlayers();
    
    // Listen for response
    multiplayerClient.on('online_players', (players) => {
        const playerList = players
            .filter(p => p !== currentUser.username)
            .map(p => `<option value="${p}">${p}</option>`)
            .join('');
        
        // Update dropdown if it exists
        const select = document.getElementById('artifactTargetPlayer');
        if (select && select.tagName === 'SELECT') {
            select.innerHTML = '<option value="">Select player...</option>' + playerList;
        }
    });
}

// Disconnect on logout
function handleLogoutMultiplayer() {
    if (!confirm('Are you sure you want to logout?')) return;
    
    // Disconnect from server
    multiplayerClient.disconnect();
    
    // Clear current user
    currentUser = null;
    
    // Hide game, show login
    document.getElementById('gameContainer').classList.remove('active');
    document.getElementById('loginScreen').style.display = 'flex';
}

console.log('🌐 Multiplayer client initialized');
console.log('📡 Ready to connect to server');
