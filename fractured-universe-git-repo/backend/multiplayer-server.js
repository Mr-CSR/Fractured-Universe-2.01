// ==================== MULTIPLAYER SERVER - server.js ====================
// Run this with: node server.js
// All players will connect to this single server instance

const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const bodyParser = require('body-parser');
const sqlite3 = require('sqlite3').verbose();

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'CHANGE-THIS-SECRET-IN-PRODUCTION';

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));

// Database
const db = new sqlite3.Database('./fractured_universe.db');

// ==================== GAME SERVER STATE ====================
// This is the SINGLE shared game state for ALL players

class MultiplayerGameServer {
    constructor() {
        this.maxPlayers = 10000;
        this.connectedPlayers = new Map(); // websocket connections
        this.playerStates = new Map(); // game states
        this.activePlayers = new Set();
        this.gameStates = new Map(); // username -> game state
        this.serverRegion = 'Global-Multiplayer';
        this.serverLoad = 0;
        this.startTime = Date.now();
        
        // Shared game world
        this.sharedPlanets = new Map(); // All discovered planets
        this.activeEffects = new Map(); // username -> active effects
        this.tradeOffers = [];
        this.chatMessages = {
            global: [],
            alliance: new Map(), // allianceId -> messages
            trade: []
        };
        
        console.log('🌐 MULTIPLAYER SERVER INITIALIZED');
        console.log(`📊 Max Capacity: ${this.maxPlayers.toLocaleString()} players`);
        console.log(`🗺️  Server Region: ${this.serverRegion}`);
        
        // Start game loop
        this.startGameLoop();
    }
    
    // Register a new player connection
    registerPlayer(ws, playerData) {
        if (this.activePlayers.size >= this.maxPlayers) {
            return { success: false, error: 'Server at maximum capacity' };
        }
        
        const username = playerData.username;
        
        // Store connection
        this.connectedPlayers.set(username, ws);
        this.activePlayers.add(username);
        
        // Initialize or load game state
        if (!this.gameStates.has(username)) {
            this.gameStates.set(username, this.createInitialGameState(playerData));
        }
        
        this.updateServerStats();
        
        // Notify all players
        this.broadcastToAll({
            type: 'player_joined',
            username: username,
            totalPlayers: this.activePlayers.size
        });
        
        console.log(`✅ Player connected: ${username} (Total: ${this.activePlayers.size})`);
        
        return { 
            success: true,
            gameState: this.gameStates.get(username),
            serverInfo: this.getServerInfo()
        };
    }
    
    // Unregister player on disconnect
    unregisterPlayer(username) {
        this.connectedPlayers.delete(username);
        this.activePlayers.delete(username);
        this.updateServerStats();
        
        // Notify all players
        this.broadcastToAll({
            type: 'player_left',
            username: username,
            totalPlayers: this.activePlayers.size
        });
        
        console.log(`❌ Player disconnected: ${username} (Total: ${this.activePlayers.size})`);
    }
    
    // Update player's game state
    updatePlayerState(username, gameState) {
        this.gameStates.set(username, gameState);
        
        // Save to database
        this.savePlayerStateToDb(username, gameState);
    }
    
    // Get player's current state
    getPlayerState(username) {
        return this.gameStates.get(username);
    }
    
    // Get all online players
    getOnlinePlayers() {
        return Array.from(this.activePlayers);
    }
    
    // Create initial game state for new player
    createInitialGameState(playerData) {
        return {
            username: playerData.username,
            race: playerData.race,
            resources: {
                credits: 50000,
                metal: 25000,
                he3: 10000,
                food: 15000,
                population: 1000
            },
            planets: [],
            fleets: [],
            research: {
                completed: [],
                queue: []
            },
            diplomacy: {
                allies: [],
                enemies: [],
                pending: []
            },
            inventory: {
                artifacts: []
            },
            activeEffects: [],
            missions: [],
            stats: {
                planetsColonized: 0,
                shipsBuilt: 0,
                battlesWon: 0,
                totalPlayTime: 0
            },
            lastUpdate: Date.now()
        };
    }
    
    // Broadcast message to all connected players
    broadcastToAll(message) {
        const messageStr = JSON.stringify(message);
        this.connectedPlayers.forEach((ws, username) => {
            if (ws.readyState === WebSocket.OPEN) {
                ws.send(messageStr);
            }
        });
    }
    
    // Send message to specific player
    sendToPlayer(username, message) {
        const ws = this.connectedPlayers.get(username);
        if (ws && ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify(message));
        }
    }
    
    // Handle chat message
    handleChatMessage(username, channel, message) {
        const chatMessage = {
            sender: username,
            message: message,
            timestamp: Date.now(),
            channel: channel
        };
        
        if (channel === 'global') {
            this.chatMessages.global.push(chatMessage);
            // Keep only last 100 messages
            if (this.chatMessages.global.length > 100) {
                this.chatMessages.global.shift();
            }
        } else if (channel === 'trade') {
            this.chatMessages.trade.push(chatMessage);
            if (this.chatMessages.trade.length > 100) {
                this.chatMessages.trade.shift();
            }
        }
        
        // Broadcast to all players
        this.broadcastToAll({
            type: 'chat_message',
            channel: channel,
            data: chatMessage
        });
    }
    
    // Handle artifact use
    handleArtifactUse(sourceUsername, targetUsername, artifactId) {
        const targetState = this.gameStates.get(targetUsername);
        
        if (!targetState) {
            return { success: false, error: 'Target player not found' };
        }
        
        // Define artifact effects
        const artifactEffects = {
            'ancient_alien_pron': {
                stat: 'populationGrowth',
                modifier: -0.45,
                duration: 172800000, // 48 hours
                description: '-45% population growth for 48 hours due to addiction'
            }
        };
        
        const effect = artifactEffects[artifactId];
        if (!effect) {
            return { success: false, error: 'Unknown artifact' };
        }
        
        // Apply effect to target
        const activeEffect = {
            artifactId: artifactId,
            artifactName: 'Ancient Alien Pron',
            type: 'debuff',
            stat: effect.stat,
            modifier: effect.modifier,
            appliedBy: sourceUsername,
            appliedAt: Date.now(),
            expiresAt: Date.now() + effect.duration,
            description: effect.description
        };
        
        if (!targetState.activeEffects) {
            targetState.activeEffects = [];
        }
        
        targetState.activeEffects.push(activeEffect);
        this.gameStates.set(targetUsername, targetState);
        
        // Notify target player
        this.sendToPlayer(targetUsername, {
            type: 'effect_applied',
            effect: activeEffect
        });
        
        // Notify source player
        this.sendToPlayer(sourceUsername, {
            type: 'artifact_used',
            target: targetUsername,
            artifact: artifactId
        });
        
        // Broadcast to all
        this.broadcastToAll({
            type: 'game_event',
            event: 'artifact_deployed',
            source: sourceUsername,
            target: targetUsername,
            artifact: artifactId
        });
        
        return { success: true };
    }
    
    // Game loop - runs continuously
    startGameLoop() {
        setInterval(() => {
            // Update resources for all players
            this.gameStates.forEach((state, username) => {
                // Calculate resource production
                state.planets.forEach(planet => {
                    if (planet.owner === username) {
                        state.resources.metal += Math.floor(planet.production.metal / 3600);
                        state.resources.he3 += Math.floor(planet.production.he3 / 3600);
                        state.resources.food += Math.floor(planet.production.food / 3600);
                    }
                });
                
                // Update population with effects
                let populationGrowth = 10; // Base growth per second
                
                if (state.activeEffects) {
                    state.activeEffects.forEach(effect => {
                        if (effect.stat === 'populationGrowth') {
                            populationGrowth *= (1 + effect.modifier);
                        }
                    });
                    
                    // Remove expired effects
                    const now = Date.now();
                    state.activeEffects = state.activeEffects.filter(effect => {
                        if (effect.expiresAt < now) {
                            // Notify player effect expired
                            this.sendToPlayer(username, {
                                type: 'effect_expired',
                                effect: effect
                            });
                            return false;
                        }
                        return true;
                    });
                }
                
                state.resources.population += Math.floor(populationGrowth);
                
                // Update research progress
                if (state.research && state.research.queue) {
                    state.research.queue.forEach((item, index) => {
                        // Update research progress
                        const elapsed = (Date.now() - item.startTime) / 1000;
                        item.progress = Math.min(100, (elapsed / item.timeRequired) * 100);
                        
                        if (item.progress >= 100) {
                            state.research.completed.push(item.name);
                            state.research.queue.splice(index, 1);
                            
                            // Notify player
                            this.sendToPlayer(username, {
                                type: 'research_completed',
                                research: item.name
                            });
                        }
                    });
                }
                
                state.lastUpdate = Date.now();
            });
            
        }, 1000); // Run every second
        
        console.log('🔄 Game loop started');
    }
    
    // Update server statistics
    updateServerStats() {
        const totalPlayers = this.activePlayers.size;
        this.serverLoad = (totalPlayers / this.maxPlayers) * 100;
        
        // Broadcast updated stats to all players
        this.broadcastToAll({
            type: 'server_stats',
            data: this.getServerInfo()
        });
    }
    
    // Get server information
    getServerInfo() {
        return {
            region: this.serverRegion,
            totalPlayers: this.activePlayers.size,
            maxPlayers: this.maxPlayers,
            serverLoad: this.serverLoad,
            uptime: Date.now() - this.startTime,
            onlinePlayers: this.getOnlinePlayers()
        };
    }
    
    // Save player state to database
    savePlayerStateToDb(username, gameState) {
        db.run(
            `UPDATE game_states SET state_json = ?, last_updated = ? WHERE user_id = (SELECT id FROM users WHERE username = ?)`,
            [JSON.stringify(gameState), Date.now(), username],
            (err) => {
                if (err) console.error('Error saving state:', err);
            }
        );
    }
    
    // Load player state from database
    loadPlayerStateFromDb(username, callback) {
        db.get(
            `SELECT gs.state_json FROM game_states gs JOIN users u ON gs.user_id = u.id WHERE u.username = ?`,
            [username],
            (err, row) => {
                if (err) {
                    console.error('Error loading state:', err);
                    callback(null);
                } else if (row) {
                    callback(JSON.parse(row.state_json));
                } else {
                    callback(null);
                }
            }
        );
    }
}

// Create SINGLE server instance
const gameServer = new MultiplayerGameServer();

// ==================== WEBSOCKET CONNECTION HANDLING ====================

wss.on('connection', (ws, req) => {
    console.log('🔌 New WebSocket connection');
    
    let username = null;
    
    ws.on('message', (message) => {
        try {
            const data = JSON.parse(message);
            
            switch(data.type) {
                case 'auth':
                    // Authenticate player
                    jwt.verify(data.token, JWT_SECRET, (err, decoded) => {
                        if (err) {
                            ws.send(JSON.stringify({ type: 'error', message: 'Invalid token' }));
                            ws.close();
                        } else {
                            username = decoded.username;
                            
                            // Load state from database or create new
                            gameServer.loadPlayerStateFromDb(username, (loadedState) => {
                                const playerData = {
                                    username: username,
                                    race: decoded.race
                                };
                                
                                if (loadedState) {
                                    gameServer.gameStates.set(username, loadedState);
                                }
                                
                                const result = gameServer.registerPlayer(ws, playerData);
                                
                                ws.send(JSON.stringify({
                                    type: 'auth_success',
                                    data: result
                                }));
                            });
                        }
                    });
                    break;
                    
                case 'state_update':
                    // Player sending updated game state
                    if (username) {
                        gameServer.updatePlayerState(username, data.state);
                    }
                    break;
                    
                case 'chat':
                    // Chat message
                    if (username) {
                        gameServer.handleChatMessage(username, data.channel, data.message);
                    }
                    break;
                    
                case 'use_artifact':
                    // Use artifact on another player
                    if (username) {
                        const result = gameServer.handleArtifactUse(username, data.target, data.artifactId);
                        ws.send(JSON.stringify({
                            type: 'artifact_result',
                            data: result
                        }));
                    }
                    break;
                    
                case 'get_online_players':
                    // Request list of online players
                    ws.send(JSON.stringify({
                        type: 'online_players',
                        players: gameServer.getOnlinePlayers()
                    }));
                    break;
                    
                case 'get_server_info':
                    // Request server information
                    ws.send(JSON.stringify({
                        type: 'server_info',
                        data: gameServer.getServerInfo()
                    }));
                    break;
            }
        } catch (error) {
            console.error('Error handling message:', error);
        }
    });
    
    ws.on('close', () => {
        if (username) {
            gameServer.unregisterPlayer(username);
        }
        console.log('🔌 WebSocket connection closed');
    });
    
    ws.on('error', (error) => {
        console.error('WebSocket error:', error);
    });
});

// ==================== HTTP API ENDPOINTS ====================

// Database setup
db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        race TEXT NOT NULL,
        created_at INTEGER NOT NULL,
        last_login INTEGER
    )`);
    
    db.run(`CREATE TABLE IF NOT EXISTS game_states (
        user_id INTEGER PRIMARY KEY,
        state_json TEXT NOT NULL,
        last_updated INTEGER NOT NULL,
        FOREIGN KEY (user_id) REFERENCES users(id)
    )`);
});

// Register
app.post('/api/auth/register', async (req, res) => {
    const { username, email, password, race } = req.body;
    
    if (!username || !email || !password || !race) {
        return res.status(400).json({ error: 'All fields required' });
    }
    
    const password_hash = await bcrypt.hash(password, 10);
    
    db.run(
        `INSERT INTO users (username, email, password_hash, race, created_at) VALUES (?, ?, ?, ?, ?)`,
        [username, email, password_hash, race, Date.now()],
        function(err) {
            if (err) return res.status(400).json({ error: 'Username or email exists' });
            
            const initialState = gameServer.createInitialGameState({ username, race });
            
            db.run(
                `INSERT INTO game_states (user_id, state_json, last_updated) VALUES (?, ?, ?)`,
                [this.lastID, JSON.stringify(initialState), Date.now()]
            );
            
            const token = jwt.sign({ id: this.lastID, username, race }, JWT_SECRET, { expiresIn: '7d' });
            res.json({ token, user: { id: this.lastID, username, email, race } });
        }
    );
});

// Login
app.post('/api/auth/login', (req, res) => {
    const { username, password } = req.body;
    
    db.get(`SELECT * FROM users WHERE username = ?`, [username], async (err, user) => {
        if (err || !user) return res.status(401).json({ error: 'Invalid credentials' });
        
        const valid = await bcrypt.compare(password, user.password_hash);
        if (!valid) return res.status(401).json({ error: 'Invalid credentials' });
        
        db.run(`UPDATE users SET last_login = ? WHERE id = ?`, [Date.now(), user.id]);
        
        const token = jwt.sign({ id: user.id, username: user.username, race: user.race }, JWT_SECRET, { expiresIn: '7d' });
        res.json({ token, user: { id: user.id, username: user.username, email: user.email, race: user.race } });
    });
});

// Get server stats
app.get('/api/server/stats', (req, res) => {
    res.json(gameServer.getServerInfo());
});

// Get online players
app.get('/api/server/players', (req, res) => {
    res.json({ players: gameServer.getOnlinePlayers() });
});

// ==================== START SERVER ====================

server.listen(PORT, () => {
    console.log('');
    console.log('╔═══════════════════════════════════════════════════════╗');
    console.log('║                                                       ║');
    console.log('║       🌌 FRACTURED UNIVERSE MULTIPLAYER SERVER 🌌     ║');
    console.log('║                                                       ║');
    console.log('╚═══════════════════════════════════════════════════════╝');
    console.log('');
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`🌐 HTTP API: http://localhost:${PORT}`);
    console.log(`🔌 WebSocket: ws://localhost:${PORT}`);
    console.log(`📂 Serving static files from: ./public/`);
    console.log('');
    console.log('📋 Place your index.html in the "public" folder');
    console.log('');
    console.log('✅ All players will connect to THIS SINGLE SERVER');
    console.log('');
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down server...');
    
    // Notify all connected players
    gameServer.broadcastToAll({
        type: 'server_shutdown',
        message: 'Server is shutting down. Please reconnect in a moment.'
    });
    
    // Close all websocket connections
    wss.clients.forEach(client => {
        client.close();
    });
    
    // Close database
    db.close(() => {
        console.log('💾 Database connection closed');
        process.exit(0);
    });
});
