# 🌟 ARTIFACT SYSTEM INTEGRATION GUIDE
## Ancient Alien Pron Artifact

This guide will help you integrate the complete artifact system into your Fractured Universe game.

---

## 📋 Overview

The artifact system adds:
- **Inventory Management** - Store and manage artifacts
- **Ancient Alien Pron** - Legendary artifact with population debuff
- **Active Effects Tracking** - Monitor buffs/debuffs
- **Player-vs-Player Mechanics** - Use artifacts against other players
- **Discovery System** - Find artifacts while exploring

---

## 🎯 Features

### Ancient Alien Pron Artifact
- **Name**: Ancient Alien Pron
- **Rarity**: Legendary (Gold/Orange gradient)
- **Effect**: -45% population growth for 48 hours due to addiction
- **Stackable**: Yes (max 5)
- **Tradeable**: Yes
- **Discovery**: 5% chance when scouting planets

---

## 🔧 Integration Steps

### Step 1: Add Navigation Tab

Find the navigation panel in your index.html (around line 700-800) and add:

```html
<div class="nav-tab" onclick="switchTab('inventory')">
    <span class="nav-icon">🎒</span>
    <span>Inventory</span>
</div>
```

### Step 2: Add Content Section

In the main content area (around line 900-1000), add:

```html
<!-- Inventory Section -->
<div class="content-section" id="inventorySection">
    <h2 class="section-title">Inventory & Artifacts</h2>
    
    <div style="margin-bottom: 32px;">
        <h3 style="font-size: 20px; margin-bottom: 16px; color: var(--accent-primary);">Artifacts</h3>
        <div class="inventory-grid" id="inventoryArtifacts"></div>
    </div>
    
    <div>
        <h3 style="font-size: 20px; margin-bottom: 16px; color: var(--accent-danger);">Active Effects</h3>
        <div id="activeEffectsList"></div>
    </div>
</div>
```

### Step 3: Add CSS Styles

Add the contents of `artifact-system-styles.css` to the `<style>` section of your index.html.

### Step 4: Add JavaScript Code

Add the contents of `artifact-system-patch.js` to the `<script>` section of your index.html, BEFORE the closing `</script>` tag.

### Step 5: Embed the Artifact Image

The artifact image has been converted to base64. Replace the placeholder in ARTIFACTS definition:

```javascript
image: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgA...' // Full base64 string
```

Use the file `/tmp/alienpron_base64.txt` for the complete base64 string.

### Step 6: Update Game Initialization

In the game initialization function (where gameState is created), add:

```javascript
inventory: {
    artifacts: []
},
activeEffects: []
```

### Step 7: Hook Discovery into Scout Function

Find the `scoutNewPlanet()` or equivalent function and add:

```javascript
// After successfully discovering a planet
discoverRandomArtifact();
```

### Step 8: Add Inventory Tab Switch Handler

In the `switchTab()` function, add:

```javascript
case 'inventory':
    updateInventoryUI();
    updateEffectsUI();
    break;
```

---

## 🎮 Usage

### For Players:

1. **Discover Artifacts**: Scout planets to find Ancient Alien Pron (5% chance)
2. **View Inventory**: Click the Inventory tab in navigation
3. **Inspect Artifact**: Click on an artifact card to view details
4. **Use on Enemy**: Enter target player username and click "Deploy"
5. **Monitor Effects**: See active effects in the Active Effects section

### For Victims:

1. **Get Notification**: "Player X used Ancient Alien Pron on you!"
2. **View Effect**: Check Active Effects to see debuff details
3. **Wait it Out**: Effect lasts 48 hours
4. **Population Impact**: Growth reduced by 45% during this time

---

## 🔄 How It Works

### Discovery System
```javascript
// 5% chance when scouting
if (Math.random() < 0.05) {
    addArtifactToInventory('ancient_alien_pron', 1);
}
```

### Inventory Management
- Artifacts stored in `gameState.inventory.artifacts`
- Each artifact has: id, name, quantity, acquiredAt
- Stack limit enforced (max 5 for Ancient Alien Pron)

### Effect Application
- Effect stored in target's `gameState.activeEffects`
- Contains: artifact info, modifier, duration, timestamps
- Automatically expires after 48 hours (172,800,000 ms)

### Population Growth Impact
```javascript
// In population calculation
let growthRate = baseGrowthRate;
gameState.activeEffects.forEach(effect => {
    if (effect.stat === 'populationGrowth') {
        growthRate *= (1 + effect.modifier); // -45% = 0.55x growth
    }
});
```

---

## 📊 Database Schema (for backend)

If adding backend support, use this schema:

```sql
CREATE TABLE artifacts (
    id INT PRIMARY KEY AUTO_INCREMENT,
    player_id INT NOT NULL,
    artifact_id VARCHAR(50) NOT NULL,
    quantity INT DEFAULT 1,
    acquired_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (player_id) REFERENCES users(id)
);

CREATE TABLE active_effects (
    id INT PRIMARY KEY AUTO_INCREMENT,
    target_player_id INT NOT NULL,
    source_player_id INT NOT NULL,
    artifact_id VARCHAR(50) NOT NULL,
    effect_type VARCHAR(20) NOT NULL,
    stat VARCHAR(50) NOT NULL,
    modifier DECIMAL(5,2) NOT NULL,
    applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP NOT NULL,
    FOREIGN KEY (target_player_id) REFERENCES users(id),
    FOREIGN KEY (source_player_id) REFERENCES users(id)
);
```

### Backend API Endpoints

```javascript
// POST /api/artifacts/use
{
    artifactId: 'ancient_alien_pron',
    targetUsername: 'enemy_player'
}

// GET /api/artifacts/inventory
// Returns player's current artifacts

// GET /api/effects/active
// Returns player's active effects
```

---

## 🎨 Customization

### Add More Artifacts

```javascript
ARTIFACTS['new_artifact'] = {
    id: 'new_artifact',
    name: 'New Artifact Name',
    description: 'Description here',
    rarity: 'epic', // common, uncommon, rare, epic, legendary
    effect: {
        type: 'buff', // or 'debuff'
        target: 'self', // or 'enemy'
        stat: 'productionSpeed', // any stat
        modifier: 0.25, // +25%
        duration: 86400000, // 24 hours
        description: '+25% production speed for 24 hours'
    },
    image: 'data:image/png;base64,...',
    canStack: true,
    maxStack: 3,
    tradeable: true
};
```

### Modify Discovery Rate

```javascript
// Change from 5% to 10%
if (Math.random() < 0.10) {
    addArtifactToInventory('ancient_alien_pron', 1);
}
```

### Adjust Effect Duration

```javascript
duration: 86400000,  // 24 hours
duration: 172800000, // 48 hours (current)
duration: 604800000, // 1 week
```

---

## 🐛 Testing Checklist

- [ ] Navigation tab appears and is clickable
- [ ] Inventory section displays correctly
- [ ] Artifact discovery triggers during planet scouting
- [ ] Artifact appears in inventory with correct image
- [ ] Click artifact to open details modal
- [ ] Can target player and use artifact
- [ ] Target receives effect notification
- [ ] Effect appears in Active Effects list
- [ ] Timer counts down correctly
- [ ] Effect expires after 48 hours
- [ ] Population growth reduced by 45%
- [ ] Multiple artifacts stack correctly (up to 5)
- [ ] Cannot use on self
- [ ] Cannot exceed stack limit

---

## 🚀 Advanced Features (Future)

- **Artifact Trading**: Exchange artifacts with other players
- **Crafting System**: Combine artifacts to create new ones
- **Artifact Sets**: Bonuses for collecting related artifacts
- **Cursed Artifacts**: Negative effects on holder
- **Legendary Quests**: Earn artifacts through missions
- **Artifact Marketplace**: Buy/sell artifacts for credits

---

## 💡 Pro Tips

1. **Strategic Timing**: Use artifacts before major conflicts
2. **Stack Wisely**: Keep 2-3 in inventory for emergencies
3. **Target Selection**: Hit enemies during their expansion phase
4. **Trade Value**: Legendary artifacts are valuable trading commodities
5. **Defense**: Monitor active effects to anticipate enemy strategies

---

## 🔗 Related Files

- `artifact-system-patch.js` - Complete JavaScript code
- `artifact-system-styles.css` - CSS styling
- `/tmp/alienpron_base64.txt` - Base64 encoded artifact image
- `index.html` - Main game file (to be updated)

---

## 📞 Support

For questions or issues:
1. Check that all code is properly integrated
2. Verify base64 image is complete
3. Test in browser console for JavaScript errors
4. Ensure gameState initialization includes new fields

---

**Your artifact system is ready to deploy! 🌟**
