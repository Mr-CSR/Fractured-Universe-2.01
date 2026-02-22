# 🌌 Fractured Universe - Space RTS MMO

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![Version](https://img.shields.io/badge/version-2.0-green.svg)](https://github.com/yourusername/fractured-universe)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](http://makeapullrequest.com)

A fully-featured, browser-based space strategy MMO game with real-time multiplayer, bounty hunting, artifacts, and economic warfare.

![Fractured Universe Screenshot](https://via.placeholder.com/800x400/0a0e1a/00d9ff?text=Fractured+Universe)

## 🎮 Live Demo

**Frontend Only (Single Player):** [Play Now](https://your-game.netlify.app)  
**Full Multiplayer:** Coming Soon

## ✨ Features

### Core Gameplay
- 🌍 **Galaxy Exploration** - Scout and discover star systems
- 🏗️ **Planet Colonization** - Build and manage colonies
- 🚀 **Fleet Management** - Command massive space fleets
- 🔬 **Research System** - Unlock 11+ technologies
- ⚔️ **Combat** - Strategic space battles
- 💰 **Economy** - Dynamic resource management

### Multiplayer Features
- 🤝 **Diplomacy** - Form alliances and trade
- 💬 **Real-time Chat** - Global, Alliance, and Trade channels
- 📊 **Leaderboards** - Compete across multiple categories
- 🎯 **Bounty System** - Place bounties up to 1 BILLION credits
- 🌟 **Artifacts** - Discover and deploy powerful items
- 🌐 **True MMO** - All players on one shared server

### Advanced Systems
- 🎯 **Bounty Hunting** - Place and claim bounties on enemies
- 📖 **Ancient Artifacts** - Discover Ancient Alien Pron (population debuff)
- 💸 **Economic Balance** - Challenging economy with 35% reduced credit generation
- 🎨 **Professional UI** - Custom-designed space theme
- 📱 **Responsive** - Works on desktop, tablet, and mobile

## 🚀 Quick Start

### Option 1: Play Locally (Single Player)

```bash
# Clone the repository
git clone https://github.com/yourusername/fractured-universe.git

# Open the game
cd fractured-universe/frontend
open index.html
```

### Option 2: Full Multiplayer Setup

```bash
# 1. Clone repository
git clone https://github.com/yourusername/fractured-universe.git
cd fractured-universe

# 2. Set up backend
cd backend
npm install
cp .env.example .env
# Edit .env and set JWT_SECRET
npm start

# 3. Open frontend
cd ../frontend
# Update serverUrl in index.html to point to your backend
open index.html
```

### Option 3: Deploy to Cloud

**Frontend (Netlify):**
```bash
cd frontend
netlify deploy --prod
```

**Backend (Heroku):**
```bash
cd backend
heroku create your-app-name
heroku config:set JWT_SECRET="your-secret-key"
git push heroku main
```

See [Deployment Guide](docs/NETLIFY_DEPLOYMENT_GUIDE.md) for detailed instructions.

## 📦 Repository Structure

```
fractured-universe/
├── frontend/                    # Client-side game
│   ├── index.html              # Main game file (9.3MB)
│   ├── bounty-system.js        # Bounty hunting system
│   ├── artifact-system-patch.js # Artifact system
│   ├── economic-balance-patch.js # Economic rebalance
│   ├── multiplayer-client.js   # WebSocket client
│   └── netlify.toml            # Netlify config
├── backend/                     # Server-side (Node.js)
│   ├── multiplayer-server.js   # Main server
│   ├── package.json            # Dependencies
│   └── Procfile                # Heroku config
├── docs/                        # Documentation
│   ├── README.md               # Main documentation
│   ├── BOUNTY_SYSTEM_GUIDE.md  # Bounty system docs
│   ├── ARTIFACT_SYSTEM_GUIDE.md # Artifact system docs
│   ├── ECONOMIC_BALANCE_GUIDE.md # Economy docs
│   ├── MULTIPLAYER_SETUP_GUIDE.md # Multiplayer setup
│   └── NETLIFY_DEPLOYMENT_GUIDE.md # Deploy guide
├── tests/                       # Test suite
│   └── test-suite.html         # Interactive tests
├── assets/                      # Game assets
├── .gitignore                  # Git ignore file
├── LICENSE                     # MIT License
└── README.md                   # This file
```

## 🎯 Game Systems

### Bounty System
- Place bounties on enemy players (10k - 1 BILLION credits)
- 10% placement fee, 90% hunter reward
- Multi-contributor support
- 7-day expiration with 75% refund
- 24-hour cooldown per target

[Full Bounty System Guide →](docs/BOUNTY_SYSTEM_GUIDE.md)

### Artifact System
- **Ancient Alien Pron** - Legendary artifact
- Effect: -45% population growth for 48 hours
- 5% discovery rate when scouting
- Stackable up to 5
- Deploy against any player

[Full Artifact Guide →](docs/ARTIFACT_SYSTEM_GUIDE.md)

### Economic Balance
- Starting credits: 50,000 → 32,500 (35% reduction)
- All credit income reduced by 35%
- More strategic resource management
- Trade and diplomacy more important

[Full Economic Guide →](docs/ECONOMIC_BALANCE_GUIDE.md)

## 🛠️ Technology Stack

### Frontend
- **Pure HTML5/CSS3/JavaScript** - No frameworks required
- **Canvas API** - Galaxy map rendering
- **LocalStorage** - Offline mode
- **WebSocket** - Real-time multiplayer

### Backend
- **Node.js** - Runtime
- **Express** - Web framework
- **WebSocket (ws)** - Real-time communication
- **SQLite** - Database (upgradable to PostgreSQL)
- **JWT** - Authentication
- **bcrypt** - Password hashing

## 📊 Game Statistics

- **4 Playable Races** with unique bonuses
- **11+ Research Technologies**
- **6 Building Types** (Mine, Reactor, Farm, Shipyard, Lab, Defense)
- **5+ Ship Classes** (Fighter, Corvette, Frigate, Destroyer, Battleship)
- **Multiple Mission Types** with auto-generation
- **3 Chat Channels** (Global, Alliance, Trade)
- **4 Leaderboard Categories** (Military, Planets, Economy, Research)

## 🎨 Customization

All game values are easily customizable:

```javascript
// Starting resources
resources: { credits: 32500, metal: 25000, he3: 10000, food: 15000 }

// Bounty limits
BOUNTY_CONFIG: {
    minimumBounty: 10000,
    maximumBounty: 1000000000
}

// Economic multiplier
CREDIT_MULTIPLIER: 0.65  // 35% reduction

// UI colors
:root {
    --accent-primary: #00d9ff;
    --accent-secondary: #00ff9d;
}
```

## 🧪 Testing

Run the comprehensive test suite:

```bash
cd tests
open test-suite.html
```

The test suite includes:
- ✅ 20 automated tests
- ✅ Bounty system validation
- ✅ Economic balance verification
- ✅ Artifact system tests
- ✅ Integration tests
- ✅ Performance benchmarks

## 📱 Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+
- Mobile browsers (iOS Safari, Chrome Mobile)

## 🤝 Contributing

Contributions are welcome! Please read our [Contributing Guide](CONTRIBUTING.md) first.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Inspired by classic space strategy games
- Built with love for the space RTS community
- Special thanks to all contributors

## 📞 Support

- 📖 [Documentation](docs/)
- 🐛 [Report Bug](https://github.com/yourusername/fractured-universe/issues)
- 💡 [Request Feature](https://github.com/yourusername/fractured-universe/issues)
- 💬 [Discord Community](https://discord.gg/your-invite)

## 🗺️ Roadmap

### Version 2.1 (Coming Soon)
- [ ] More ship classes
- [ ] Territory control system
- [ ] Advanced combat mechanics
- [ ] Clan/Guild system

### Version 3.0 (Future)
- [ ] Mobile native apps
- [ ] VR support
- [ ] Procedural galaxy generation
- [ ] AI opponents with personalities

## 📈 Status

- **Development Status:** Active
- **Multiplayer Status:** Beta
- **Current Version:** 2.0
- **Last Updated:** February 2026

## 🌟 Star History

If you find this project useful, please consider giving it a ⭐!

---

**Built with ❤️ for the space strategy community**

[Play Now](https://your-game.netlify.app) | [Documentation](docs/) | [Report Bug](https://github.com/yourusername/fractured-universe/issues)
