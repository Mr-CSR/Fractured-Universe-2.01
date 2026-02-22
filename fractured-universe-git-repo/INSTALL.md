# 🚀 Installation Guide

## Quick Start (5 Minutes)

### Option 1: Play Locally (No Setup Required)

```bash
# 1. Download or clone the repository
git clone https://github.com/yourusername/fractured-universe.git

# 2. Open the game
cd fractured-universe/frontend
open index.html  # Mac
# or
start index.html # Windows
# or
xdg-open index.html # Linux
```

That's it! The game will work immediately in single-player mode.

---

## Full Multiplayer Setup (20 Minutes)

### Prerequisites

- Node.js 14+ ([Download](https://nodejs.org/))
- npm (comes with Node.js)
- Git ([Download](https://git-scm.com/))

### Step 1: Clone Repository

```bash
git clone https://github.com/yourusername/fractured-universe.git
cd fractured-universe
```

### Step 2: Run Setup Script

```bash
# Make setup script executable (Mac/Linux)
chmod +x setup.sh

# Run setup
./setup.sh
```

Or manually:

```bash
# Install backend dependencies
cd backend
npm install

# Create environment file
cp .env.example .env
```

### Step 3: Configure Environment

Edit `backend/.env` and set your JWT secret:

```bash
JWT_SECRET=your-super-secure-random-string-at-least-32-characters
```

Generate a secure random string:
```bash
# Mac/Linux
openssl rand -hex 32

# Windows (PowerShell)
[Convert]::ToBase64String((1..32|%{Get-Random -Maximum 256}))
```

### Step 4: Start Backend Server

```bash
cd backend
npm start
```

You should see:
```
🚀 Server running on port 3000
🌐 HTTP API: http://localhost:3000
🔌 WebSocket: ws://localhost:3000
✅ All players will connect to THIS SINGLE SERVER
```

### Step 5: Update Frontend

Open `frontend/index.html` and find this line (around line 200-300):

```javascript
this.serverUrl = 'ws://localhost:3000';
```

Change it to your server URL (for production):
```javascript
this.serverUrl = 'wss://your-backend.herokuapp.com';
```

### Step 6: Open Game

```bash
cd frontend
open index.html
```

---

## Deploy to Cloud

### Frontend (Netlify) - FREE

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Login
netlify login

# Deploy
cd frontend
netlify deploy --prod
```

Your game is now at: `https://your-site.netlify.app`

### Backend (Heroku) - FREE

```bash
# Install Heroku CLI
# Download from: https://devcenter.heroku.com/articles/heroku-cli

# Login
heroku login

# Create app
cd backend
heroku create your-game-api

# Set environment variables
heroku config:set JWT_SECRET="$(openssl rand -hex 32)"

# Deploy
git init
git add .
git commit -m "Deploy backend"
git push heroku main
```

Your API is now at: `https://your-game-api.herokuapp.com`

### Update Frontend URLs

After deploying backend, update `frontend/index.html`:

```javascript
this.serverUrl = 'wss://your-game-api.herokuapp.com';
this.apiUrl = 'https://your-game-api.herokuapp.com';
```

Then redeploy frontend:
```bash
cd frontend
netlify deploy --prod
```

---

## Verification

### Test Backend

```bash
curl http://localhost:3000/api/server/stats
```

Should return JSON with server info.

### Test Frontend

1. Open `http://localhost:3000` (if backend serves it)
2. Or open `frontend/index.html` directly
3. Register a new account
4. Start playing!

### Test Multiplayer

1. Open game in Chrome
2. Register as "Player1"
3. Open game in Firefox (or incognito)
4. Register as "Player2"
5. Both players should see each other online!

---

## Troubleshooting

### "Cannot find module" Error

```bash
cd backend
rm -rf node_modules package-lock.json
npm install
```

### "Port already in use"

```bash
# Kill process on port 3000
# Mac/Linux
lsof -ti:3000 | xargs kill -9

# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

### "WebSocket connection failed"

- Check backend is running
- Verify serverUrl in frontend code
- Use `wss://` for HTTPS sites (not `ws://`)

### Database Issues

```bash
# Delete and recreate database
cd backend
rm fractured_universe.db
npm start
```

---

## Docker Setup (Optional)

```bash
# Build image
docker build -t fractured-universe .

# Run container
docker run -p 3000:3000 -e JWT_SECRET="your-secret" fractured-universe
```

---

## Development Mode

### Backend with auto-reload

```bash
cd backend
npm install -g nodemon
nodemon multiplayer-server.js
```

### Frontend with live server

```bash
npm install -g live-server
cd frontend
live-server
```

---

## Need Help?

- 📖 [Full Documentation](docs/)
- 🐛 [Report Issues](https://github.com/yourusername/fractured-universe/issues)
- 💬 [Discord Community](https://discord.gg/your-invite)
- 📧 [Email Support](mailto:support@your-domain.com)

---

**Enjoy conquering the galaxy! 🌌🚀**
