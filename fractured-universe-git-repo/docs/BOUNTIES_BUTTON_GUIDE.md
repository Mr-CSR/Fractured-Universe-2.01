# 🎯 BOUNTIES BUTTON INTEGRATION GUIDE

## What This Adds

A dedicated **"Bounties"** navigation button that displays:
- ✅ All active bounties on players
- ✅ Bounty values (total and hunter reward)
- ✅ Target player names
- ✅ Time remaining
- ✅ Number of contributors
- ✅ Filter options (All, High Value, My Bounties)
- ✅ Search functionality
- ✅ Live statistics dashboard

---

## 🔧 Integration Steps

### Step 1: Add Navigation Button

Find the navigation panel in your `index.html` (look for other `nav-tab` elements) and add:

```html
<div class="nav-tab" onclick="switchTab('bounties')" id="bountiesTab">
    <span class="nav-icon">🎯</span>
    <span>Bounties</span>
    <span class="bounty-count-badge" id="bountyCountBadge" style="display: none;">0</span>
</div>
```

**Location hint:** Add this after the Leaderboard tab or wherever you want it in the navigation.

---

### Step 2: Add Content Section

Find the content sections area (look for other `content-section` divs) and add:

```html
<div class="content-section" id="bountiesSection">
    <h2 class="section-title">
        🎯 Active Bounties
        <button class="btn btn-warning" onclick="showPlaceBountyModal()" style="float: right;">
            Place New Bounty
        </button>
    </h2>
    
    <!-- Bounty Statistics -->
    <div class="bounty-stats-grid" style="margin-bottom: 30px;">
        <div class="stat-card">
            <div class="stat-value" id="totalActiveBounties">0</div>
            <div class="stat-label">Active Bounties</div>
        </div>
        <div class="stat-card">
            <div class="stat-value" id="totalBountyValue">0</div>
            <div class="stat-label">Total Credits</div>
        </div>
        <div class="stat-card">
            <div class="stat-value" id="highestBounty">0</div>
            <div class="stat-label">Highest Bounty</div>
        </div>
        <div class="stat-card">
            <div class="stat-value" id="myBountiesCount">0</div>
            <div class="stat-label">My Bounties</div>
        </div>
    </div>
    
    <!-- Filter Controls -->
    <div style="margin-bottom: 20px; display: flex; gap: 12px; align-items: center;">
        <button class="btn btn-secondary" onclick="filterBounties('all')" id="filterAll">
            All Bounties
        </button>
        <button class="btn btn-secondary" onclick="filterBounties('high')" id="filterHigh">
            High Value (100k+)
        </button>
        <button class="btn btn-secondary" onclick="filterBounties('mine')" id="filterMine">
            My Bounties
        </button>
        <input type="text" class="form-input" placeholder="Search player..." 
               onkeyup="searchBounties(this.value)" style="flex: 1; max-width: 300px;">
    </div>
    
    <!-- Active Bounties List -->
    <div id="activeBountiesList"></div>
    
    <!-- Empty State -->
    <div id="emptyBountiesState" style="display: none; text-align: center; padding: 60px 20px;">
        <div style="font-size: 64px; margin-bottom: 20px;">🎯</div>
        <h3 style="color: var(--text-secondary); margin-bottom: 12px;">No Active Bounties</h3>
        <p style="color: var(--text-muted); margin-bottom: 24px;">
            Be the first to place a bounty on an enemy!
        </p>
        <button class="btn btn-warning" onclick="showPlaceBountyModal()">
            Place First Bounty
        </button>
    </div>
</div>
```

---

### Step 3: Add CSS Styles

Add the CSS from `bounties-button-patch.js` to your `<style>` section.

The key styles include:
- `.bounty-count-badge` - Notification badge
- `.bounty-stats-grid` - Statistics layout
- `.bounty-list-item` - Individual bounty cards
- `.bounty-mega-badge` - Special badge for 1M+ bounties
- Filter button styles

---

### Step 4: Add JavaScript Functions

Add all the JavaScript functions from `bounties-button-patch.js` to your `<script>` section.

Key functions:
- `updateBountyCountBadge()` - Updates notification count
- `updateBountyStatistics()` - Updates stats dashboard
- `displayActiveBounties()` - Renders bounty list
- `filterBounties()` - Filters by category
- `searchBounties()` - Search functionality
- `prepareToClaimBounty()` - Hunt target

---

### Step 5: Update switchTab Function

Find your `switchTab()` function and add this case:

```javascript
function switchTab(tabName) {
    // ... existing code ...
    
    switch(tabName) {
        // ... existing cases ...
        
        case 'bounties':
            onBountiesTabActivated();
            break;
    }
}
```

---

### Step 6: Initialize on Load

Add to your game initialization:

```javascript
// After loading game state
updateBountyCountBadge();
```

---

## 🎨 Visual Preview

### Navigation Button
```
┌─────────────────┐
│ 🎯 Bounties  ⓷ │  ← Badge shows active count
└─────────────────┘
```

### Bounties Panel
```
╔═══════════════════════════════════════════════════╗
║  🎯 Active Bounties          [Place New Bounty]  ║
╠═══════════════════════════════════════════════════╣
║                                                   ║
║  ┌─────┐  ┌─────┐  ┌─────┐  ┌─────┐            ║
║  │  5  │  │ 450k│  │ 100k│  │  2  │            ║
║  │Active│  │Total│  │High │  │Mine │            ║
║  └─────┘  └─────┘  └─────┘  └─────┘            ║
║                                                   ║
║  [All] [High Value] [My Bounties] [Search...]   ║
║                                                   ║
║  ┌───────────────────────────────────────────┐  ║
║  │ WANTED                    ⭐ MEGA BOUNTY  │  ║
║  │ PlayerName123             ┌──────────────┐│  ║
║  │ "Destroyed my fleet!"     │ Total Bounty ││  ║
║  │                           │  1,000,000   ││  ║
║  │ 👥 3 Contributors         │ Hunter: 900k ││  ║
║  │ ⏰ 5d 12h Remaining       └──────────────┘│  ║
║  │ 💰 900,000 Reward                         │  ║
║  │                                           │  ║
║  │ [View Details] [Add to Bounty] [Hunt]    │  ║
║  └───────────────────────────────────────────┘  ║
║                                                   ║
╚═══════════════════════════════════════════════════╝
```

---

## 🎯 Features

### Statistics Dashboard
- **Active Bounties** - Total number of bounties
- **Total Credits** - Sum of all bounty values
- **Highest Bounty** - Biggest single bounty
- **My Bounties** - Bounties you contributed to

### Filters
- **All Bounties** - Shows everything
- **High Value** - Only bounties ≥ 100,000 credits
- **My Bounties** - Only bounties you've placed

### Search
- Real-time player name search
- Case-insensitive
- Updates as you type

### Bounty Cards
Each bounty displays:
- ✅ WANTED tag
- ✅ Target player name
- ✅ Reason (if provided)
- ✅ Total bounty amount
- ✅ Hunter reward (90%)
- ✅ Number of contributors
- ✅ Time remaining
- ✅ Action buttons

### Special Features
- **Mega Bounty Badge** - Shows on bounties ≥ 1,000,000 credits
- **Shimmer Effect** - Animated background on cards
- **Pulse Animation** - Notification badge pulses
- **Your Bounty Tag** - Shows which bounties you've contributed to

---

## 🔄 Auto-Updates

The system automatically:
- Updates badge count when bounties change
- Refreshes display every 30 seconds
- Shows real-time statistics
- Highlights your bounties

---

## 🎮 User Actions

### View Details
- Click any bounty card
- Shows full bounty information
- Lists all contributors with amounts
- Option to add to bounty

### Add to Bounty
- Click "Add to Bounty" button
- Modal opens with contribution form
- Shows new total after your contribution
- Instant update on success

### Hunt Target
- Click "Hunt Target" button
- Shows confirmation with reward amount
- Initiates attack (integrates with combat system)
- Claim bounty after successful attack

---

## 📊 Example Data

```javascript
// Example bounties displayed:
{
    target: "EnemyPlayer",
    totalReward: 500000,
    contributors: [
        { username: "Player1", amount: 300000 },
        { username: "Player2", amount: 200000 }
    ],
    expiresAt: Date.now() + (5 * 24 * 60 * 60 * 1000), // 5 days
    reason: "Attacked my colonies"
}
```

**Displays as:**
```
┌────────────────────────────────────┐
│ WANTED                             │
│ EnemyPlayer                        │
│ "Attacked my colonies"             │
│                                    │
│ 👥 2 Contributors                  │
│ ⏰ 5d 0h Remaining                │
│ 💰 450,000 Reward                 │
│                                    │
│ Total Bounty: 500,000 credits     │
│ Hunter gets: 450,000 credits      │
└────────────────────────────────────┘
```

---

## ✅ Testing Checklist

After integration:
- [ ] Navigation button appears
- [ ] Badge shows correct count
- [ ] Statistics display correctly
- [ ] All bounties show in list
- [ ] Filters work (All, High, Mine)
- [ ] Search works
- [ ] Bounty cards are clickable
- [ ] Details modal opens
- [ ] Add to bounty works
- [ ] Empty state shows when no bounties
- [ ] Mega bounty badge shows for 1M+
- [ ] Auto-refresh works (30s)

---

## 🎨 Customization

### Change mega bounty threshold:
```javascript
const isMegaBounty = bounty.totalReward >= 1000000; // Change this value
```

### Change high value filter:
```javascript
if (filter === 'high') {
    bounties = bounties.filter(b => b.totalReward >= 100000); // Change threshold
}
```

### Change refresh interval:
```javascript
setInterval(() => {
    // ...
}, 30000); // Change from 30 seconds to your preferred time
```

---

## 🚀 Ready to Use!

All code is in `bounties-button-patch.js`. Just:
1. Copy HTML to index.html
2. Copy CSS to <style>
3. Copy JavaScript to <script>
4. Test and enjoy!

**Your players can now easily view and hunt bounties! 🎯**
