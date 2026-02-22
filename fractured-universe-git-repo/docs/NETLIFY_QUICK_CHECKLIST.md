# ✅ NETLIFY DEPLOYMENT CHECKLIST
## Follow these steps in order

---

## 🎯 CHOOSE YOUR PATH

### Path A: Single-Player Only (Simplest) ⭐ RECOMMENDED FOR BEGINNERS
- ✅ No backend needed
- ✅ 5 minutes to deploy
- ✅ 100% FREE forever
- ❌ No real multiplayer (players can't interact)

### Path B: Full Multiplayer
- ✅ Real multiplayer experience
- ✅ Players interact in real-time
- ✅ FREE tier available
- ⏱️ 20 minutes to deploy

---

## 📋 PATH A: SINGLE-PLAYER DEPLOYMENT

### Step 1: Get Your Files Ready
```
✅ Download index.html from outputs folder
✅ Download netlify.toml from outputs folder
✅ Put both in same folder
```

### Step 2: Go to Netlify
```
1. Open browser
2. Go to: https://app.netlify.com
3. Click "Sign up" (use GitHub, Google, or Email)
4. Verify your email
```

### Step 3: Deploy Your Game
```
METHOD 1 - DRAG & DROP (EASIEST):
1. Click "Add new site" → "Deploy manually"
2. Drag your folder (with index.html) into the box
3. Wait 30 seconds
4. DONE! Your game is live!

METHOD 2 - NETLIFY CLI:
1. Open terminal/command prompt
2. Run: npm install -g netlify-cli
3. Run: netlify login
4. Navigate to your folder: cd path/to/your/folder
5. Run: netlify deploy --prod
6. Follow prompts
7. DONE!
```

### Step 4: Get Your URL
```
Your game is now live at:
https://random-name-12345.netlify.app

You can rename it:
1. Click "Site settings"
2. Click "Change site name"
3. Enter new name
4. Now: https://your-game-name.netlify.app
```

### ✅ PATH A COMPLETE!
Your game is live! Share the URL with friends!

---

## 📋 PATH B: FULL MULTIPLAYER DEPLOYMENT

### PART 1: Deploy Backend (20 minutes)

#### Step 1: Sign up for Heroku
```
1. Go to: https://signup.heroku.com
2. Create free account
3. Verify email
4. Add credit card (required, but won't be charged on free tier)
```

#### Step 2: Install Heroku CLI
```
Mac:
  brew tap heroku/brew && brew install heroku

Windows:
  Download from: https://devcenter.heroku.com/articles/heroku-cli

Linux:
  curl https://cli-assets.heroku.com/install.sh | sh
```

#### Step 3: Prepare Backend Files
```
Create folder structure:
backend/
  ├── multiplayer-server.js  (from outputs folder)
  ├── package.json           (use package-multiplayer.json)
  └── Procfile               (from outputs folder)
```

#### Step 4: Deploy Backend
```
Open terminal in backend folder and run:

1. git init
2. git add .
3. git commit -m "Initial commit"
4. heroku login
5. heroku create your-game-api
6. heroku config:set JWT_SECRET="change-this-to-random-string"
7. git push heroku main

Wait 2-3 minutes...

✅ Backend deployed!
Your API: https://your-game-api.herokuapp.com
```

#### Step 5: Test Backend
```
Open browser and go to:
https://your-game-api.herokuapp.com/api/server/stats

Should see JSON response with server info
```

### PART 2: Update & Deploy Frontend

#### Step 6: Update index.html
```
Open index.html in text editor

Find this line (around line 200-300):
this.serverUrl = 'ws://localhost:3000';

Change to:
this.serverUrl = 'wss://your-game-api.herokuapp.com';

Find this line:
const response = await fetch('http://localhost:3000/api/auth/login'

Change to:
const response = await fetch('https://your-game-api.herokuapp.com/api/auth/login'

Do the same for the register function!

SAVE the file!
```

#### Step 7: Deploy Frontend to Netlify
```
Same as Path A:

1. Go to https://app.netlify.com
2. Click "Add new site" → "Deploy manually"
3. Drag folder with updated index.html
4. Wait 30 seconds
5. DONE!

Your game: https://your-game.netlify.app
```

### ✅ PATH B COMPLETE!
You now have FULL MULTIPLAYER!

---

## 🧪 TESTING YOUR DEPLOYMENT

### For Path A (Single-Player):
```
1. Open your Netlify URL
2. Register account
3. Play the game
4. ✅ Works!
```

### For Path B (Multiplayer):
```
1. Open your Netlify URL in Chrome
2. Register as "Player1"
3. Open same URL in Firefox (or Incognito)
4. Register as "Player2"
5. Both should see: "👥 2 players online"
6. Send chat message from Player1
7. Player2 should see it instantly!
8. ✅ Multiplayer works!
```

---

## 🎨 CUSTOM DOMAIN (Optional)

### If you own a domain:

```
1. In Netlify dashboard:
   - Click "Domain settings"
   - Click "Add custom domain"
   - Enter: yourgame.com
   - Follow DNS instructions from your domain provider

2. SSL is automatic and FREE!

3. Your game is now at: https://yourgame.com
```

---

## 🐛 TROUBLESHOOTING

### "Site not loading"
```
- Wait 1 minute (sometimes takes time)
- Hard refresh: Ctrl+F5 (Windows) or Cmd+Shift+R (Mac)
- Check Netlify deploy log for errors
```

### "Cannot connect to server" (Multiplayer)
```
- Check Heroku logs: heroku logs --tail
- Verify backend URL in index.html is correct
- Make sure using wss:// (not ws://) for HTTPS sites
- Restart Heroku: heroku restart
```

### "CORS Error"
```
Backend needs to allow your Netlify domain.

In multiplayer-server.js, find:
app.use(cors());

Change to:
app.use(cors({
    origin: 'https://your-site.netlify.app'
}));

Redeploy backend!
```

---

## 💰 COSTS

### FREE TIER LIMITS

**Netlify (Frontend):**
- ✅ FREE forever
- 100GB bandwidth/month
- Unlimited sites

**Heroku (Backend):**
- ✅ FREE (with credit card)
- App sleeps after 30min of inactivity
- Wakes up automatically when accessed (~30 seconds)
- 550 free dyno hours/month

### UPGRADE OPTIONS

**Netlify Pro:** $19/month
- More bandwidth
- Better support

**Heroku Hobby:** $7/month
- App never sleeps
- Always instant

---

## ✅ FINAL CHECKLIST

After deployment, verify:

- [ ] Game loads at Netlify URL
- [ ] Can register new account
- [ ] Can login
- [ ] Game plays without errors
- [ ] Console shows no errors (F12)
- [ ] [Multiplayer only] Can see other players
- [ ] [Multiplayer only] Chat works
- [ ] [Multiplayer only] Backend stays online

---

## 🎉 YOU'RE LIVE!

### Share your game:
```
Twitter: "Check out my new space strategy game! [URL]"
Reddit: Post to r/WebGames or r/IndieGaming
Discord: Share in gaming communities
Friends: Send them the link!
```

### Your URLs:
```
Frontend: https://your-game.netlify.app
Backend: https://your-game-api.herokuapp.com

Remember these for updates!
```

---

## 🔄 UPDATING YOUR GAME

### To update frontend:
```
1. Edit index.html
2. Go to Netlify
3. Drag new version
4. Done!

Or with CLI:
netlify deploy --prod
```

### To update backend:
```
1. Edit multiplayer-server.js
2. git add .
3. git commit -m "Update"
4. git push heroku main
5. Done!
```

---

## 📞 NEED HELP?

### Check logs:
```
Netlify: Dashboard → Deploys → View log
Heroku: heroku logs --tail
Browser: Press F12 → Console tab
```

### Common fixes:
```
1. Hard refresh browser (Ctrl+F5)
2. Clear browser cache
3. Check all URLs are correct
4. Restart Heroku: heroku restart
5. Redeploy Netlify
```

---

## 🚀 READY TO LAUNCH!

Follow the steps above and your game will be live in minutes!

**Good luck, Commander! The galaxy awaits! 🌌**
