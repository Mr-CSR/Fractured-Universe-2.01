# 🎯 BOUNTY SYSTEM INTEGRATION GUIDE
## Complete Implementation Instructions

---

## 📋 Overview

The bounty system allows players to:
- Place bounties on enemy players for credits
- Add to existing bounties (multiple contributors)
- Claim bounties by attacking targets
- Cancel bounties for partial refund
- View active bounties and history

---

## 🎮 How It Works

### Player A (Wants Revenge)
1. Goes to Bounty Board
2. Places 50,000 credit bounty on Player B
3. Pays 55,000 total (50k bounty + 5k fee)
4. Bounty is now active

### Player C (Bounty Hunter)
1. Sees bounty on Player B
2. Attacks Player B successfully
3. Claims bounty
4. Receives 45,000 credits (90% of bounty)
5. 5,000 credits goes to server (10% fee)

### Features:
- **Multiple Contributors**: Multiple players can add to same bounty
- **Time Limit**: Bounties expire after 7 days
- **Cooldown**: 24 hours between placing bounties on same player
- **Refund System**: Cancel for 50% refund, expire for 75% refund

---

## 🔧 Integration Steps

### Step 1: Add Navigation Tab

In your index.html navigation panel, add:

```html
<div class="nav-tab" onclick="switchTab('bounties')">
    <span class="nav-icon">🎯</span>
    <span>Bounties</span>
</div>
```

### Step 2: Add Content Section

In the main content area, add:

```html
<!-- Bounty Section -->
<div class="content-section" id="bountiesSection">
    <h2 class="section-title">Bounty Board</h2>
    
    <div style="margin-bottom: 24px;">
        <button class="btn btn-warning" onclick="showPlaceBountyModal()">
            Place Bounty
        </button>
        <button class="btn btn-secondary" onclick="updateBountyBoardUI()" style="margin-left: 12px;">
            Refresh
        </button>
    </div>
    
    <!-- Statistics -->
    <div class="bounty-stats-container">
        <div class="bounty-stat-card">
            <div class="stat-value" id="totalActiveBounties">0</div>
            <div class="stat-label">Active Bounties</div>
        </div>
        <div class="bounty-stat-card">
            <div class="stat-value" id="totalBountyValue">0</div>
            <div class="stat-label">Total Credits</div>
        </div>
        <div class="bounty-stat-card">
            <div class="stat-value" id="myBountiesPlaced">0</div>
            <div class="stat-label">My Bounties</div>
        </div>
        <div class="bounty-stat-card">
            <div class="stat-value" id="myBountiesClaimed">0</div>
            <div class="stat-label">Claims</div>
        </div>
    </div>
    
    <!-- Active Bounties -->
    <h3 style="font-size: 20px; margin-bottom: 16px; color: var(--accent-warning);">Active Bounties</h3>
    <div class="bounty-board" id="bountyBoard"></div>
    
    <!-- Bounty History -->
    <h3 style="font-size: 20px; margin: 32px 0 16px; color: var(--text-secondary);">Recent Activity</h3>
    <div id="bountyHistory"></div>
</div>
```

### Step 3: Add JavaScript

Add the contents of `bounty-system.js` to your `<script>` section:

```html
<script>
    // Include entire bounty-system.js here
    // OR load as separate file:
    // <script src="bounty-system.js"></script>
</script>
```

### Step 4: Add CSS Styles

Add the contents of `bounty-system.css` to your `<style>` section:

```html
<style>
    /* Include entire bounty-system.css here */
</style>
```

### Step 5: Update Tab Switch Function

In your `switchTab()` function, add:

```javascript
case 'bounties':
    updateBountyBoardUI();
    updateBountyStats();
    break;
```

### Step 6: Initialize on Game Load

In your game initialization function:

```javascript
function initializeGame() {
    // ... existing code ...
    
    // Initialize bounty system
    if (!gameState.bounties) {
        gameState.bounties = {
            active: new Map(),
            history: []
        };
    }
    
    // Load bounties from game state
    if (gameState.bounties.active) {
        bountySystem.activeBounties = new Map(gameState.bounties.active);
    }
    if (gameState.bounties.history) {
        bountySystem.bountyHistory = gameState.bounties.history;
    }
    
    // ... rest of initialization ...
}
```

### Step 7: Save Bounties with Game State

Update your save function:

```javascript
function saveGameState() {
    // ... existing code ...
    
    // Save bounties
    gameState.bounties = {
        active: Array.from(bountySystem.activeBounties.entries()),
        history: bountySystem.bountyHistory
    };
    
    // ... rest of save code ...
}
```

### Step 8: Hook into Combat System

When a player attacks another player:

```javascript
function attackPlayer(targetUsername, attackValue) {
    // ... your existing attack code ...
    
    // After successful attack, check for bounty
    const bounty = bountySystem.getBountyOnPlayer(targetUsername);
    
    if (bounty && attackValue >= BOUNTY_CONFIG.minAttackValue) {
        // Show bounty claim prompt
        setTimeout(() => {
            showBountyClaimPrompt(targetUsername, attackValue, bounty);
        }, 1000);
    }
}

function showBountyClaimPrompt(targetUsername, attackValue, bounty) {
    const reward = Math.floor(bounty.totalReward * BOUNTY_CONFIG.hunterReward);
    
    const content = `
        <h3 style="color: var(--accent-warning); margin-bottom: 16px;">🎯 Bounty Available!</h3>
        <p style="margin-bottom: 20px;">
            You successfully attacked <strong>${targetUsername}</strong> who has an active bounty!
        </p>
        
        <div class="card" style="margin-bottom: 20px; background: rgba(255, 170, 0, 0.1);">
            <div style="display: flex; justify-content: space-between; margin-bottom: 12px;">
                <span>Bounty Reward:</span>
                <strong style="color: gold; font-size: 20px;">${formatNumber(reward)} credits</strong>
            </div>
            <div style="font-size: 12px; color: var(--text-secondary);">
                (90% of ${formatNumber(bounty.totalReward)} total bounty)
            </div>
        </div>
        
        <div style="display: flex; gap: 12px;">
            <button class="btn btn-warning" onclick="claimBountyFromPrompt('${targetUsername}', ${attackValue})" style="flex: 1;">
                Claim Bounty
            </button>
            <button class="btn btn-secondary" onclick="closeModal()" style="flex: 1;">
                Decline
            </button>
        </div>
    `;
    
    showModal('Bounty Available', content);
}

function claimBountyFromPrompt(targetUsername, attackValue) {
    const result = bountySystem.claimBounty(targetUsername, attackValue);
    
    if (result.success) {
        closeModal();
        updateBountyBoardUI();
    }
}
```

---

## 🌐 Multiplayer Integration

### Server-Side (multiplayer-server.js)

Add to your server's game state management:

```javascript
// In MultiplayerGameServer class
constructor() {
    // ... existing code ...
    this.activeBounties = new Map(); // target -> bounty data
}

// Handle bounty placement
handleBountyPlacement(sourceUsername, targetUsername, amount, reason) {
    const sourceState = this.gameStates.get(sourceUsername);
    
    if (!sourceState) {
        return { success: false, error: 'Source player not found' };
    }
    
    // Validate
    const totalCost = amount + Math.floor(amount * 0.10);
    if (sourceState.resources.credits < totalCost) {
        return { success: false, error: 'Insufficient credits' };
    }
    
    // Deduct credits
    sourceState.resources.credits -= totalCost;
    
    // Create or update bounty
    const existingBounty = this.activeBounties.get(targetUsername);
    
    const bountyData = {
        target: targetUsername,
        totalReward: existingBounty ? existingBounty.totalReward + amount : amount,
        contributors: existingBounty ? [...existingBounty.contributors] : [],
        createdAt: existingBounty ? existingBounty.createdAt : Date.now(),
        expiresAt: Date.now() + 604800000, // 7 days
        reason: reason,
        status: 'active'
    };
    
    bountyData.contributors.push({
        username: sourceUsername,
        amount: amount,
        timestamp: Date.now()
    });
    
    this.activeBounties.set(targetUsername, bountyData);
    
    // Broadcast to all players
    this.broadcastToAll({
        type: 'bounty_placed',
        target: targetUsername,
        amount: amount,
        placer: sourceUsername,
        totalReward: bountyData.totalReward
    });
    
    return { success: true, bountyData: bountyData };
}

// Handle bounty claim
handleBountyClaim(hunterUsername, targetUsername, attackValue) {
    const bounty = this.activeBounties.get(targetUsername);
    
    if (!bounty || bounty.status !== 'active') {
        return { success: false, error: 'No active bounty' };
    }
    
    const hunterState = this.gameStates.get(hunterUsername);
    if (!hunterState) {
        return { success: false, error: 'Hunter not found' };
    }
    
    // Calculate reward
    const reward = Math.floor(bounty.totalReward * 0.90);
    
    // Award credits
    hunterState.resources.credits += reward;
    
    // Update bounty
    bounty.status = 'claimed';
    bounty.claimedBy = hunterUsername;
    bounty.claimedAt = Date.now();
    
    this.activeBounties.delete(targetUsername);
    
    // Broadcast
    this.broadcastToAll({
        type: 'bounty_claimed',
        target: targetUsername,
        hunter: hunterUsername,
        reward: reward
    });
    
    return { success: true, reward: reward };
}
```

### WebSocket Message Handlers

Add to your WebSocket message handler:

```javascript
ws.on('message', (message) => {
    const data = JSON.parse(message);
    
    switch(data.type) {
        // ... existing cases ...
        
        case 'place_bounty':
            if (username) {
                const result = gameServer.handleBountyPlacement(
                    username,
                    data.target,
                    data.amount,
                    data.reason
                );
                ws.send(JSON.stringify({
                    type: 'bounty_result',
                    data: result
                }));
            }
            break;
            
        case 'claim_bounty':
            if (username) {
                const result = gameServer.handleBountyClaim(
                    username,
                    data.target,
                    data.attackValue
                );
                ws.send(JSON.stringify({
                    type: 'bounty_claim_result',
                    data: result
                }));
            }
            break;
            
        case 'get_bounties':
            const bounties = Array.from(gameServer.activeBounties.values());
            ws.send(JSON.stringify({
                type: 'bounties_list',
                bounties: bounties
            }));
            break;
    }
});
```

### Client-Side Multiplayer Calls

Update the bounty system to use multiplayer:

```javascript
// In placeBounty function, add:
if (typeof multiplayerClient !== 'undefined' && multiplayerClient.connected) {
    multiplayerClient.send({
        type: 'place_bounty',
        target: targetUsername,
        amount: amount,
        reason: reason
    });
}

// In claimBounty function, add:
if (typeof multiplayerClient !== 'undefined' && multiplayerClient.connected) {
    multiplayerClient.send({
        type: 'claim_bounty',
        target: targetUsername,
        attackValue: attackValue
    });
}
```

---

## 📊 Configuration

All settings are in `BOUNTY_CONFIG`:

```javascript
const BOUNTY_CONFIG = {
    minimumBounty: 10000,           // Minimum credits to place bounty
    maximumBounty: 1000000000,      // Maximum credits per bounty (1 BILLION)
    bountyFee: 0.10,                // 10% fee for placing bounty
    hunterReward: 0.90,             // 90% goes to hunter
    bountyExpiration: 604800000,    // 7 days
    minAttackValue: 5000,           // Min damage to claim bounty
    cooldownPeriod: 86400000        // 24 hours cooldown
};
```

Customize as needed!

---

## 🎨 UI Components

### Bounty Board
Shows all active bounties with:
- Target player name
- Total reward amount
- Number of contributors
- Time remaining
- Reason (if provided)

### Bounty Details Modal
Shows:
- Large "WANTED" poster
- Detailed bounty information
- List of all contributors
- Options to add to bounty or claim

### Place Bounty Modal
- Target player input
- Amount slider/input
- Reason text area
- Cost preview (bounty + 10% fee)
- Submit button

---

## 🧪 Testing

### Test Bounty Placement
```javascript
// In browser console:
bountySystem.placeBounty('TestPlayer', 10000, 'Test bounty');
// Should deduct 11,000 credits (10k + 10% fee)
```

### Test Bounty Claim
```javascript
// Place bounty first, then:
bountySystem.claimBounty('TestPlayer', 6000);
// Should receive 9,000 credits (90% of 10k)
```

### Test Expiration
```javascript
// Check expirations manually:
bountySystem.checkExpirations();
```

---

## 🐛 Troubleshooting

### Bounty not appearing
- Check `updateBountyBoardUI()` is called
- Verify bounty was successfully placed
- Check browser console for errors

### Can't claim bounty
- Ensure attack value >= minAttackValue (5000)
- Check bounty hasn't expired
- Verify bounty is still active

### Credits not deducted
- Check player has sufficient credits
- Verify total cost calculation (bounty + 10% fee)

---

## ✅ Testing Checklist

- [ ] Navigation tab appears
- [ ] Bounty board loads
- [ ] Can place bounty on another player
- [ ] Credits deducted correctly (bounty + 10% fee)
- [ ] Bounty appears in active bounties list
- [ ] Can view bounty details
- [ ] Can add to existing bounty
- [ ] Can claim bounty after attack
- [ ] Hunter receives 90% of bounty
- [ ] Bounty removed after claim
- [ ] Can cancel bounty for 50% refund
- [ ] Bounties expire after 7 days
- [ ] Cooldown prevents spam
- [ ] Statistics update correctly
- [ ] History tracks all events

---

## 🚀 Advanced Features

### Future Enhancements:
- **Bounty Contracts**: Specific requirements to claim
- **Anonymous Bounties**: Hide contributor identities
- **Bounty Tiers**: Bronze, Silver, Gold bounties
- **Hunter Reputation**: Track successful claims
- **Bounty Alerts**: Notifications when bounty placed on you
- **Team Bounties**: Alliance bounties on enemy alliances

---

## 📞 Support

If you encounter issues:
1. Check browser console for errors
2. Verify all files are properly included
3. Test functions individually
4. Check multiplayer connection if using it

---

**Your bounty system is ready to deploy! 🎯**
