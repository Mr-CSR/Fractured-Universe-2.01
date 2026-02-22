# 🚀 NETLIFY DEPLOYMENT GUIDE
## Fractured Universe - Complete Step-by-Step Instructions

---

## 📋 Overview

Netlify is perfect for hosting your game's **frontend**, but since it's a static hosting service, we need a separate backend server for multiplayer. This guide covers BOTH.

### Architecture

```
┌─────────────────────────────────────────────────────┐
│                    NETLIFY                          │
│              (Static Frontend)                      │
│                                                     │
│  • index.html (game interface)                     │
│  • All client-side JavaScript                      │
│  • Static assets                                   │
│                                                     │
│  URL: https://your-game.netlify.app                │
└──────────────────┬──────────────────────────────────┘
                   │
                   │ WebSocket + API Calls
                   │
                   ↓
┌─────────────────────────────────────────────────────┐
│              BACKEND SERVER                         │
│          (Heroku / Railway / Render)                │
│                                                     │
│  • multiplayer-server.js                           │
│  • Database                                        │
│  • WebSocket connections                           │
│                                                     │
│  URL: https://your-game-api.herokuapp.com          │
└─────────────────────────────────────────────────────┘
```

---

## 🎯 OPTION 1: Frontend on Netlify (Simple)

**Best for**: Single-player or demo without real multiplayer
**Time**: 5 minutes
**Cost**: FREE

### Step 1: Prepare Your Files

Create a folder with just your frontend:

```
my-game/
├── index.html
└── netlify.toml (optional)
```

### Step 2: Update index.html for Single-Player

Remove or comment out multiplayer code:

```javascript
// Comment out these lines in index.html:
// const multiplayerClient = new MultiplayerClient();
// multiplayerClient.connect(token);

// Keep the localStorage-based game (already in your file)
```

### Step 3: Deploy to Netlify

**Method A: Drag & Drop (Easiest)**

1. Go to https://app.netlify.com
2. Click "Sign up" (or "Log in")
3. Click "Sites" → "Add new site" → "Deploy manually"
4. Drag your `index.html` into the upload box
5. Done! Your game is live at `https://random-name.netlify.app`

**Method B: GitHub Deploy (Recommended)**

1. Create a GitHub account at https://github.com
2. Create a new repository called "fractured-universe"
3. Upload your `index.html`:
   ```bash
   git init
   git add index.html
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/fractured-universe.git
   git push -u origin main
   ```
4. Go to https://app.netlify.com
5. Click "Add new site" → "Import an existing project"
6. Choose "GitHub"
7. Authorize Netlify to access your repos
8. Select "fractured-universe" repository
9. Click "Deploy site"
10. Your game is live!

### Step 4: Custom Domain (Optional)

1. In Netlify dashboard, click "Domain settings"
2. Click "Add custom domain"
3. Enter your domain (e.g., `fractureduniverse.com`)
4. Follow DNS instructions
5. SSL certificate auto-generated (free HTTPS!)

---

## 🎯 OPTION 2: Full Multiplayer (Frontend + Backend)

**Best for**: True multiplayer experience
**Time**: 20 minutes
**Cost**: FREE (with limitations)

### Architecture

- **Frontend** (Netlify): index.html → FREE
- **Backend** (Heroku/Railway/Render): multiplayer-server.js → FREE tier available

---

## 📦 STEP-BY-STEP: Full Multiplayer Setup

### PART A: Deploy Backend Server

We'll use **Heroku** (easiest) or **Railway** (modern alternative).

---

#### 🟣 HEROKU DEPLOYMENT

**Step 1: Create Heroku Account**

1. Go to https://signup.heroku.com
2. Sign up for free account
3. Verify your email

**Step 2: Install Heroku CLI**

```bash
# Mac
brew tap heroku/brew && brew install heroku

# Windows
# Download from: https://devcenter.heroku.com/articles/heroku-cli

# Linux
curl https://cli-assets.heroku.com/install.sh | sh
```

**Step 3: Prepare Backend Files**

Create a folder for your backend:

```
backend/
├── multiplayer-server.js
├── package.json           (use package-multiplayer.json)
└── Procfile
```

Create `Procfile` (tells Heroku how to start your app):

```
web: node multiplayer-server.js
```

**Step 4: Update multiplayer-server.js**

Add this at the top:

```javascript
const PORT = process.env.PORT || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'CHANGE-IN-PRODUCTION';

// Update server.listen():
server.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Server running on port ${PORT}`);
});
```

**Step 5: Deploy to Heroku**

```bash
# Navigate to backend folder
cd backend

# Initialize git
git init
git add .
git commit -m "Initial backend"

# Login to Heroku
heroku login

# Create Heroku app
heroku create fractured-universe-api

# Set environment variables
heroku config:set JWT_SECRET="your-super-secret-random-string-change-this-12345"

# Deploy
git push heroku main

# Your backend is now live at:
# https://fractured-universe-api.herokuapp.com
```

**Step 6: Test Your Backend**

```bash
# Check if it's running
curl https://fractured-universe-api.herokuapp.com/api/server/stats

# Should return JSON with server stats
```

---

#### 🚂 RAILWAY DEPLOYMENT (Alternative)

**Step 1: Create Railway Account**

1. Go to https://railway.app
2. Click "Start a New Project"
3. Sign in with GitHub

**Step 2: Deploy Backend**

```bash
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# Initialize project
cd backend
railway init

# Deploy
railway up

# Set environment variables
railway variables set JWT_SECRET="your-super-secret-key"

# Get your URL
railway domain

# Your backend is live at:
# https://fractured-universe-api.up.railway.app
```

---

### PART B: Deploy Frontend to Netlify

**Step 1: Update index.html with Backend URL**

In your `index.html`, find the `MultiplayerClient` class and update:

```javascript
class MultiplayerClient {
    constructor() {
        this.ws = null;
        this.connected = false;
        this.token = null;
        
        // UPDATE THIS LINE with your backend URL:
        // For Heroku:
        this.serverUrl = 'wss://fractured-universe-api.herokuapp.com';
        // For Railway:
        // this.serverUrl = 'wss://fractured-universe-api.up.railway.app';
        
        // For API calls, also update:
        this.apiUrl = 'https://fractured-universe-api.herokuapp.com';
        
        // ... rest of the code
    }
}

// Update fetch calls to use backend URL
async function handleLoginMultiplayer(event) {
    event.preventDefault();
    
    const username = document.getElementById('loginUsername').value.trim();
    const password = document.getElementById('loginPassword').value;
    
    try {
        // UPDATE THIS URL:
        const response = await fetch('https://fractured-universe-api.herokuapp.com/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        
        // ... rest of the code
    } catch (error) {
        console.error('Login error:', error);
    }
}

// Do the same for handleRegisterMultiplayer
async function handleRegisterMultiplayer(event) {
    // ... 
    const response = await fetch('https://fractured-universe-api.herokuapp.com/api/auth/register', {
        // ...
    });
}
```

**Step 2: Create netlify.toml (Optional but Recommended)**

Create `netlify.toml` in your frontend folder:

```toml
[build]
  publish = "."

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200

[[headers]]
  for = "/*"
    [headers.values]
    Access-Control-Allow-Origin = "*"
```

**Step 3: Deploy to Netlify**

```bash
# Prepare frontend folder
frontend/
├── index.html
└── netlify.toml

# Option A: Drag & Drop
# Go to https://app.netlify.com
# Drag the frontend folder
# Done!

# Option B: Netlify CLI
npm install -g netlify-cli
cd frontend
netlify login
netlify init
netlify deploy --prod
```

**Step 4: Test Everything**

1. Open your Netlify URL: `https://your-site.netlify.app`
2. Register a new account
3. Check browser console (F12)
4. You should see:
   ```
   🔌 Connecting to multiplayer server...
   ✅ Connected to server
   ✅ Authenticated with server
   👥 1 players online
   ```

5. Open another browser/incognito window
6. Register another account
7. Both should see: `👥 2 players online`
8. Test chat - messages should appear for both players

---

## 🔧 Complete File Structure

### Your Project Layout

```
fractured-universe/
│
├── frontend/                    # Deploy to Netlify
│   ├── index.html              # Your game (updated with backend URLs)
│   └── netlify.toml            # Netlify configuration
│
└── backend/                     # Deploy to Heroku/Railway
    ├── multiplayer-server.js   # Your server
    ├── package.json            # Dependencies
    ├── Procfile                # Heroku start command
    └── .env.example            # Environment variables template
```

---

## 🌐 Environment Variables

### Backend (.env file or Heroku config)

```bash
# Required
JWT_SECRET=your-super-secret-random-string-min-32-characters
PORT=3000

# Optional
NODE_ENV=production
DATABASE_URL=your-database-url-if-using-postgres
```

### Setting on Heroku

```bash
heroku config:set JWT_SECRET="your-secret-here"
heroku config:set NODE_ENV="production"
```

### Setting on Railway

```bash
railway variables set JWT_SECRET="your-secret-here"
railway variables set NODE_ENV="production"
```

---

## 🔒 Security Checklist

Before going live:

- [ ] Change JWT_SECRET to a strong random string
- [ ] Enable HTTPS (automatic on Netlify/Heroku)
- [ ] Update CORS settings in backend:
  ```javascript
  app.use(cors({
    origin: 'https://your-site.netlify.app',
    credentials: true
  }));
  ```
- [ ] Set up rate limiting (already in server code)
- [ ] Never commit .env files
- [ ] Use environment variables for all secrets

---

## 🎨 Custom Domain Setup

### For Netlify (Frontend)

1. Buy domain from Namecheap, GoDaddy, etc.
2. In Netlify dashboard → Domain settings
3. Add custom domain: `fractureduniverse.com`
4. Update DNS records (Netlify provides instructions)
5. SSL automatically configured (free!)

### For Heroku (Backend)

```bash
# Add custom domain
heroku domains:add api.fractureduniverse.com

# Get DNS target
heroku domains

# Add CNAME record in your DNS:
# api.fractureduniverse.com → your-app.herokuapp.com
```

Final URLs:
- Frontend: `https://fractureduniverse.com`
- Backend: `https://api.fractureduniverse.com`

---

## 📊 Testing Your Deployment

### Test Checklist

1. **Frontend Loads**
   - [ ] Open Netlify URL in browser
   - [ ] Page loads without errors
   - [ ] No console errors (F12)

2. **Backend Connection**
   - [ ] Registration works
   - [ ] Login works
   - [ ] WebSocket connects (check console)
   - [ ] See "✅ Connected to server" message

3. **Multiplayer Features**
   - [ ] Open 2+ browsers
   - [ ] Both players see same online count
   - [ ] Chat messages work
   - [ ] Artifacts work between players
   - [ ] Server stats update

4. **Persistence**
   - [ ] Login, play, logout
   - [ ] Login again - game state restored
   - [ ] Data persists between sessions

---

## 🐛 Troubleshooting

### "Cannot connect to server"

**Problem**: Frontend can't reach backend

**Check**:
1. Is backend URL correct in index.html?
2. Is backend actually running? (Check Heroku logs)
3. HTTPS/WSS mismatch? (Use wss:// for HTTPS sites)

**Solution**:
```bash
# Check Heroku logs
heroku logs --tail

# Restart Heroku app
heroku restart

# Check if backend is accessible
curl https://your-backend.herokuapp.com/api/server/stats
```

### "CORS Error"

**Problem**: Cross-origin request blocked

**Solution**: Update backend CORS settings:
```javascript
app.use(cors({
    origin: [
        'https://your-site.netlify.app',
        'http://localhost:3000'  // for local testing
    ],
    credentials: true
}));
```

### "WebSocket connection failed"

**Problem**: Can't establish WebSocket connection

**Check**:
1. Are you using `wss://` (not `ws://`) for HTTPS sites?
2. Is WebSocket port open on backend?

**Solution**: Update client:
```javascript
// For HTTPS Netlify site, use wss://
this.serverUrl = 'wss://your-backend.herokuapp.com';
```

### "Application error" on Heroku

**Problem**: Backend crashed

**Check logs**:
```bash
heroku logs --tail
```

**Common fixes**:
```bash
# Ensure Procfile exists and is correct
echo "web: node multiplayer-server.js" > Procfile

# Ensure package.json has start script
# In package.json:
"scripts": {
    "start": "node multiplayer-server.js"
}

# Redeploy
git add .
git commit -m "Fix Procfile"
git push heroku main
```

---

## 💰 Cost Breakdown

### Free Tier (Perfect for Testing)

**Netlify**:
- ✅ FREE forever
- ✅ 100GB bandwidth/month
- ✅ Unlimited sites
- ✅ Free SSL
- ✅ Custom domains

**Heroku**:
- ✅ FREE (with credit card verification)
- ✅ 550-1000 dyno hours/month
- ✅ Sleeps after 30min inactivity
- ⚠️ Wakes up on first request (~30 seconds)

**Railway**:
- ✅ $5 FREE credit/month
- ✅ Pay only for usage
- ✅ No sleeping
- ✅ Better for active games

### Paid Tier (For Production)

**Netlify Pro**: $19/month
- 400GB bandwidth
- Better performance

**Heroku Hobby**: $7/month per dyno
- No sleeping
- Always online
- SSL included

**Railway Pro**: Pay as you go
- ~$5-20/month typical usage
- Scales automatically

---

## 🚀 Quick Deploy Commands

### Complete deployment in one go:

```bash
# 1. Deploy Backend to Heroku
cd backend
heroku create fractured-universe-api
heroku config:set JWT_SECRET="$(openssl rand -hex 32)"
git add .
git commit -m "Deploy backend"
git push heroku main

# 2. Update frontend with backend URL
# Edit index.html, set serverUrl to your Heroku URL

# 3. Deploy Frontend to Netlify
cd ../frontend
netlify deploy --prod

# Done! 🎉
```

---

## 📱 Mobile Optimization

For better mobile experience:

```html
<!-- Add to index.html <head> -->
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
```

---

## 🎯 Next Steps

After deployment:

1. **Test thoroughly** with multiple users
2. **Monitor** Heroku logs for errors
3. **Set up** error tracking (Sentry, LogRocket)
4. **Add** analytics (Google Analytics, Plausible)
5. **Share** your game URL!
6. **Collect** user feedback
7. **Iterate** and improve

---

## 📞 Quick Links

- **Netlify Dashboard**: https://app.netlify.com
- **Heroku Dashboard**: https://dashboard.heroku.com
- **Railway Dashboard**: https://railway.app
- **Check if site is up**: https://isitdownorjust.me

---

## ✅ Success Criteria

Your deployment is successful when:

- [ ] Can access game at Netlify URL
- [ ] Can register new account
- [ ] Can login with account
- [ ] Multiple browsers can connect
- [ ] Chat works between browsers
- [ ] Artifacts work between players
- [ ] Game state persists on reload
- [ ] No console errors
- [ ] Backend stays online

---

## 🎊 You're Live!

Congratulations! Your space RTS MMO is now live on the internet!

**Share your game**:
- Tweet your Netlify URL
- Share on Discord/Reddit
- Send to friends
- Get feedback

**Your game is at**:
- Frontend: `https://your-site.netlify.app`
- Backend: `https://your-api.herokuapp.com`

**Enjoy building your space empire! 🌌🚀**
