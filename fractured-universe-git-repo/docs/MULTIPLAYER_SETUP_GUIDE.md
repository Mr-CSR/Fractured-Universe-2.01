# 🌐 TRUE MULTIPLAYER SERVER GUIDE
## Single Server Instance - All Players Connected

---

## 🎯 Problem Solved

**BEFORE**: Each player's browser created its own separate game server instance = no real multiplayer

**NOW**: ONE centralized server that ALL players connect to via WebSocket = true MMO experience

---

## 📦 Package Contents

### Server Files
- **multiplayer-server.js** - Single server instance handling all players
- **package-multiplayer.json** - Dependencies including WebSocket support

### Client Files
- **multiplayer-client.js** - Client-side code to connect to the server
- **index.html** - Update with client code

---

## 🚀 Quick Setup

### Step 1: Install Dependencies

```bash
# Install server dependencies
npm install --save ws express bcrypt jsonwebtoken cors body-parser sqlite3

# Or use the new package.json
cp package-multiplayer.json package.json
npm install
```

### Step 2: Set Up File Structure

```
your-project/
├── multiplayer-server.js    (the ONE server all players connect to)
├── package.json              (use package-multiplayer.json)
├── public/
│   └── index.html           (your game - updated with client code)
└── fractured_universe.db    (created automatically)
```

### Step 3: Update index.html

Add the multiplayer client code to your index.html `<script>` section:

```html
<script>
    // Include the contents of multiplayer-client.js here
    // OR load it as a separate file:
    // <script src="multiplayer-client.js"></script>
</script>
```

Replace these functions in your HTML:
- `handleLogin()` → `handleLoginMultiplayer()`
- `handleRegister()` → `handleRegisterMultiplayer()`
- `sendChatMessage()` → `sendChatMessageMultiplayer()`
- `useArtifactOnPlayer()` → `useArtifactOnPlayerMultiplayer()`
- `handleLogout()` → `handleLogoutMultiplayer()`

### Step 4: Start the Server

```bash
node multiplayer-server.js
```

You should see:

```
╔═══════════════════════════════════════════════════════╗
║                                                       ║
║       🌌 FRACTURED UNIVERSE MULTIPLAYER SERVER 🌌     ║
║                                                       ║
╚═══════════════════════════════════════════════════════╝

🚀 Server running on port 3000
🌐 HTTP API: http://localhost:3000
🔌 WebSocket: ws://localhost:3000
📂 Serving static files from: ./public/

📋 Place your index.html in the "public" folder

✅ All players will connect to THIS SINGLE SERVER
```

### Step 5: Open Multiple Browsers

1. Open `http://localhost:3000` in Chrome
2. Register as "Player1"
3. Open `http://localhost:3000` in Firefox
4. Register as "Player2"
5. **Both players are now on the SAME server!**

---

## 🌟 Key Features

### Single Server Instance
✅ ONE `MultiplayerGameServer` instance runs
✅ ALL players connect via WebSocket
✅ Shared game world for everyone
✅ Real-time synchronization

### Real-Time Features
✅ **Live Chat** - All players see messages instantly
✅ **Online Players** - See who's currently playing
✅ **Artifact Effects** - Use artifacts on any online player
✅ **Server Stats** - Real-time player count and server load
✅ **Game Events** - Broadcast important events to all players

### Persistent State
✅ Game state saved to SQLite database
✅ Auto-save every 30 seconds
✅ State persists between sessions
✅ Load state on reconnect

---

## 🔧 How It Works

### Server Architecture

```
                    ┌─────────────────────────┐
                    │  SINGLE SERVER INSTANCE │
                    │  (multiplayer-server.js)│
                    └────────────┬────────────┘
                                 │
                    ┌────────────┴────────────┐
                    │                         │
            ┌───────▼────────┐       ┌───────▼────────┐
            │ WebSocket Pool │       │   HTTP API     │
            │                │       │                │
            │  • Player1 WS  │       │  • /register   │
            │  • Player2 WS  │       │  • /login      │
            │  • Player3 WS  │       │  • /stats      │
            │  • ...         │       │                │
            └────────────────┘       └────────────────┘
                    │
        ┌───────────┴───────────┐
        │                       │
┌───────▼────────┐    ┌────────▼────────┐
│  Shared Game   │    │  SQLite DB      │
│  State         │    │                 │
│                │    │  • users        │
│  • Planets     │    │  • game_states  │
│  • Players     │    │  • chat         │
│  • Effects     │    │                 │
│  • Chat        │    │                 │
└────────────────┘    └─────────────────┘
```

### Connection Flow

1. **Player Opens Browser**
   - Loads index.html from server
   - JavaScript creates `MultiplayerClient`

2. **Player Logs In**
   - HTTP POST to `/api/auth/login`
   - Server returns JWT token

3. **WebSocket Connection**
   - Client connects to `ws://localhost:3000`
   - Sends authentication with JWT token
   - Server validates and registers player

4. **Game Loop**
   - Server updates game state every second
   - Resources produced, effects processed
   - Changes broadcast to all connected players

5. **Real-Time Actions**
   - Player sends chat message
   - Server broadcasts to all players
   - All players see message instantly

---

## 📊 Message Types

### Client → Server

```javascript
// Authenticate
{ type: 'auth', token: 'jwt_token_here' }

// Update game state
{ type: 'state_update', state: gameStateObject }

// Send chat
{ type: 'chat', channel: 'global', message: 'Hello!' }

// Use artifact
{ type: 'use_artifact', target: 'Enemy123', artifactId: 'ancient_alien_pron' }

// Get online players
{ type: 'get_online_players' }

// Get server info
{ type: 'get_server_info' }
```

### Server → Client

```javascript
// Authentication success
{ type: 'auth_success', data: { gameState, serverInfo } }

// Player joined
{ type: 'player_joined', username: 'Player1', totalPlayers: 5 }

// Chat message
{ type: 'chat_message', data: { sender, message, channel, timestamp } }

// Effect applied
{ type: 'effect_applied', effect: effectObject }

// Server stats
{ type: 'server_stats', data: { totalPlayers, serverLoad, uptime } }
```

---

## 🎮 Testing Multiplayer

### Test 1: Chat System

```bash
# Browser 1 (Player1)
Player1: "Hello from Player 1!"

# Browser 2 (Player2)
[Receives instantly]: "Player1: Hello from Player 1!"
```

### Test 2: Artifact Usage

```bash
# Browser 1 (Player1)
> Uses "Ancient Alien Pron" on Player2

# Browser 2 (Player2)
[Notification]: "Player1 used Ancient Alien Pron on you!"
[Effect Applied]: -45% population growth for 48 hours
```

### Test 3: Online Players

```bash
# Browser 1
> Clicks "View Online Players"
Shows: Player1 (You), Player2, Player3

# Browser 2
> Clicks "View Online Players"
Shows: Player1, Player2 (You), Player3

# Same list for everyone!
```

---

## 🔒 Security Features

✅ **JWT Authentication** - Secure token-based auth
✅ **Password Hashing** - bcrypt with salt
✅ **WebSocket Validation** - Verify tokens on connection
✅ **Database Prepared Statements** - SQL injection protection
✅ **CORS Configuration** - Controlled cross-origin access

---

## 📈 Scaling

### Single Server Limits
- **Max Players**: 10,000 (configurable)
- **WebSocket Connections**: ~10,000 concurrent
- **Database**: SQLite (good for <10k users)

### Future Scaling Options

1. **Upgrade Database**
   - SQLite → PostgreSQL
   - Support millions of users

2. **Load Balancing**
   - Multiple server instances
   - Shared Redis for state

3. **Horizontal Scaling**
   - Regional servers
   - Player sharding

---

## 🛠️ Configuration

### Change Server URL

In `multiplayer-client.js`:

```javascript
// Local development
this.serverUrl = 'ws://localhost:3000';

// Production
this.serverUrl = 'wss://yourdomain.com';  // Note: wss:// for HTTPS
```

### Change Max Players

In `multiplayer-server.js`:

```javascript
this.maxPlayers = 10000;  // Change to your limit
```

### Change Auto-Save Interval

In `multiplayer-client.js`:

```javascript
setInterval(() => {
    multiplayerClient.updateGameState(gameState);
}, 30000);  // 30 seconds - change as needed
```

---

## 🐛 Troubleshooting

### "WebSocket connection failed"

**Problem**: Client can't connect to server

**Solutions**:
1. Ensure server is running: `node multiplayer-server.js`
2. Check server URL in client code
3. Verify port 3000 is not in use
4. Check firewall settings

### "EADDRINUSE: port already in use"

**Problem**: Port 3000 is already taken

**Solutions**:
```bash
# Find process using port 3000
lsof -i :3000

# Kill the process
kill -9 <PID>

# Or change port in server
const PORT = process.env.PORT || 4000;
```

### "Players not seeing each other's actions"

**Problem**: Actions not broadcasting

**Solutions**:
1. Check browser console for errors
2. Verify WebSocket connection status
3. Check server logs for messages
4. Ensure `multiplayerClient.connected === true`

### "Database locked"

**Problem**: SQLite database is locked

**Solutions**:
```bash
# Stop server
# Delete database (WARNING: loses data)
rm fractured_universe.db

# Restart server (recreates database)
node multiplayer-server.js
```

---

## 🚀 Deployment

### Deploy to Heroku

```bash
# Login to Heroku
heroku login

# Create app
heroku create your-game-name

# Add buildpack
heroku buildpacks:set heroku/nodejs

# Set JWT secret
heroku config:set JWT_SECRET="your-super-secret-key-change-this"

# Deploy
git add .
git commit -m "Deploy multiplayer server"
git push heroku main

# Open
heroku open
```

Update client URL:
```javascript
this.serverUrl = 'wss://your-game-name.herokuapp.com';
```

### Deploy to DigitalOcean/AWS

1. Create Ubuntu server
2. Install Node.js
3. Upload files
4. Install dependencies: `npm install`
5. Install PM2: `npm install -g pm2`
6. Start server: `pm2 start multiplayer-server.js`
7. Configure domain and SSL

---

## ✅ Verification Checklist

Test these to confirm multiplayer is working:

- [ ] Server starts without errors
- [ ] Can register new account
- [ ] Can login with account
- [ ] WebSocket connects (check browser console)
- [ ] Can see online player count
- [ ] Chat messages appear for all players
- [ ] Using artifact affects target player
- [ ] Server stats update in real-time
- [ ] Game state persists on refresh
- [ ] Multiple players can play simultaneously
- [ ] Disconnect/reconnect works properly

---

## 🎓 Advanced Usage

### Custom Game Events

```javascript
// Server-side (multiplayer-server.js)
gameServer.broadcastToAll({
    type: 'custom_event',
    event: 'planet_destroyed',
    planet: planetName,
    destroyer: username
});

// Client-side (multiplayer-client.js)
multiplayerClient.on('custom_event', (data) => {
    if (data.event === 'planet_destroyed') {
        showNotification(`${data.destroyer} destroyed ${data.planet}!`);
    }
});
```

### Player-to-Player Messages

```javascript
// Server-side
sendToPlayer(targetUsername, {
    type: 'private_message',
    from: senderUsername,
    message: 'Secret message'
});
```

---

## 📞 Support

If you encounter issues:

1. Check server console logs
2. Check browser console (F12)
3. Verify all files are in correct locations
4. Ensure dependencies are installed
5. Test with 2+ browsers simultaneously

---

## 🎉 Success!

You now have a TRUE multiplayer server where:
- ✅ All players connect to ONE server
- ✅ Real-time synchronization
- ✅ Shared game world
- ✅ Persistent state
- ✅ Scalable architecture

**Open multiple browsers and watch players interact in real-time!** 🌌🚀
