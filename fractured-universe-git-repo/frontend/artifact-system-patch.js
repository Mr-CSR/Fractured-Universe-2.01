// ==================== ARTIFACT SYSTEM PATCH ====================
// Add this code to your index.html game file

// 1. ADD TO GAME STATE (around line 11315 or where gameState is initialized)
// Add to the player's gameState object:
/*
inventory: {
    artifacts: []
},
activeEffects: []
*/

// 2. ARTIFACT DEFINITIONS
const ARTIFACTS = {
    'ancient_alien_pron': {
        id: 'ancient_alien_pron',
        name: 'Ancient Alien Pron',
        description: 'A mysterious ancient tome containing forbidden knowledge from a long-extinct alien civilization. Its hypnotic illustrations cause severe addiction in any population exposed to it.',
        rarity: 'legendary',
        effect: {
            type: 'debuff',
            target: 'enemy',
            stat: 'populationGrowth',
            modifier: -0.45,
            duration: 172800000, // 48 hours in milliseconds
            description: '-45% population growth for 48 hours due to addiction'
        },
        image: 'data:image/png;base64,', // Add base64 here
        canStack: true,
        maxStack: 5,
        tradeable: true
    }
};

// 3. ARTIFACT FUNCTIONS

function addArtifactToInventory(artifactId, quantity = 1) {
    if (!gameState.inventory) {
        gameState.inventory = { artifacts: [] };
    }
    
    const artifact = ARTIFACTS[artifactId];
    if (!artifact) {
        console.error('Artifact not found:', artifactId);
        return false;
    }
    
    // Check if artifact already in inventory
    const existing = gameState.inventory.artifacts.find(a => a.id === artifactId);
    
    if (existing && artifact.canStack) {
        if (existing.quantity + quantity <= artifact.maxStack) {
            existing.quantity += quantity;
        } else {
            addNotification(`Cannot carry more than ${artifact.maxStack} ${artifact.name}`, 'warning');
            return false;
        }
    } else if (existing && !artifact.canStack) {
        addNotification(`You already have ${artifact.name}`, 'warning');
        return false;
    } else {
        gameState.inventory.artifacts.push({
            id: artifactId,
            name: artifact.name,
            quantity: quantity,
            acquiredAt: Date.now()
        });
    }
    
    addNotification(`Acquired ${quantity}x ${artifact.name}!`, 'success');
    updateInventoryUI();
    return true;
}

function useArtifactOnPlayer(artifactId, targetUsername) {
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
    
    // Apply effect
    const effect = {
        artifactId: artifactId,
        artifactName: artifact.name,
        type: artifact.effect.type,
        stat: artifact.effect.stat,
        modifier: artifact.effect.modifier,
        target: targetUsername,
        appliedBy: currentUser.username,
        appliedAt: Date.now(),
        expiresAt: Date.now() + artifact.effect.duration,
        description: artifact.effect.description
    };
    
    // In multiplayer, this would send to server
    // For now, we'll add to target's effects if they're in localStorage
    applyEffectToPlayer(targetUsername, effect);
    
    addNotification(`Used ${artifact.name} on ${targetUsername}!`, 'success');
    updateInventoryUI();
    
    return true;
}

function applyEffectToPlayer(targetUsername, effect) {
    // This would normally be a server-side operation
    // For demo, we'll store in localStorage
    
    const users = JSON.parse(localStorage.getItem('fracturedUniverseUsers') || '{}');
    const targetUser = users[targetUsername];
    
    if (!targetUser) {
        addNotification('Target player not found', 'danger');
        return;
    }
    
    if (!targetUser.gameState.activeEffects) {
        targetUser.gameState.activeEffects = [];
    }
    
    targetUser.gameState.activeEffects.push(effect);
    
    localStorage.setItem('fracturedUniverseUsers', JSON.stringify(users));
    
    // Add to combat log or notifications
    addNotification(`Successfully deployed ${effect.artifactName} against ${targetUsername}!`, 'warning');
}

function updateActiveEffects() {
    if (!gameState.activeEffects) {
        gameState.activeEffects = [];
    }
    
    const now = Date.now();
    
    // Remove expired effects
    const activeEffects = gameState.activeEffects.filter(effect => effect.expiresAt > now);
    
    // Show notifications for newly expired effects
    if (activeEffects.length < gameState.activeEffects.length) {
        const expiredCount = gameState.activeEffects.length - activeEffects.length;
        addNotification(`${expiredCount} effect(s) have worn off`, 'info');
    }
    
    gameState.activeEffects = activeEffects;
    
    // Apply effects to game mechanics
    activeEffects.forEach(effect => {
        if (effect.stat === 'populationGrowth' && effect.modifier < 0) {
            // Reduce population growth
            // This would be applied in the game loop
        }
    });
    
    updateEffectsUI();
}

function updateInventoryUI() {
    const inventoryContainer = document.getElementById('inventoryArtifacts');
    if (!inventoryContainer) return;
    
    if (!gameState.inventory || !gameState.inventory.artifacts || gameState.inventory.artifacts.length === 0) {
        inventoryContainer.innerHTML = '<div class="empty-state"><div class="empty-state-text">No artifacts in inventory</div></div>';
        return;
    }
    
    const html = gameState.inventory.artifacts.map(item => {
        const artifact = ARTIFACTS[item.id];
        return `
            <div class="artifact-card" onclick="showArtifactDetails('${item.id}')">
                <div class="artifact-image" style="background-image: url('${artifact.image}')"></div>
                <div class="artifact-info">
                    <div class="artifact-name ${artifact.rarity}">${artifact.name}</div>
                    <div class="artifact-quantity">x${item.quantity}</div>
                </div>
            </div>
        `;
    }).join('');
    
    inventoryContainer.innerHTML = html;
}

function updateEffectsUI() {
    const effectsContainer = document.getElementById('activeEffectsList');
    if (!effectsContainer) return;
    
    if (!gameState.activeEffects || gameState.activeEffects.length === 0) {
        effectsContainer.innerHTML = '<div class="empty-state-text">No active effects</div>';
        return;
    }
    
    const html = gameState.activeEffects.map(effect => {
        const timeRemaining = effect.expiresAt - Date.now();
        const hoursRemaining = Math.floor(timeRemaining / (1000 * 60 * 60));
        const minutesRemaining = Math.floor((timeRemaining % (1000 * 60 * 60)) / (1000 * 60));
        
        return `
            <div class="effect-card ${effect.type}">
                <div class="effect-header">
                    <div class="effect-name">${effect.artifactName}</div>
                    <div class="effect-timer">${hoursRemaining}h ${minutesRemaining}m</div>
                </div>
                <div class="effect-description">${effect.description}</div>
                <div class="effect-source">Applied by: ${effect.appliedBy}</div>
            </div>
        `;
    }).join('');
    
    effectsContainer.innerHTML = html;
}

function showArtifactDetails(artifactId) {
    const artifact = ARTIFACTS[artifactId];
    const inventoryItem = gameState.inventory.artifacts.find(a => a.id === artifactId);
    
    if (!artifact || !inventoryItem) return;
    
    const content = `
        <div style="text-align: center; margin-bottom: 24px;">
            <img src="${artifact.image}" style="max-width: 100%; max-height: 300px; border-radius: 8px; box-shadow: var(--glow-primary);">
        </div>
        
        <h3 style="color: var(--accent-primary); font-size: 24px; margin-bottom: 8px;">${artifact.name}</h3>
        <div class="badge badge-${artifact.rarity}" style="margin-bottom: 16px;">${artifact.rarity.toUpperCase()}</div>
        
        <p style="color: var(--text-secondary); margin-bottom: 20px; line-height: 1.6;">${artifact.description}</p>
        
        <div class="card" style="margin-bottom: 20px;">
            <strong style="color: var(--accent-warning);">Effect:</strong><br>
            ${artifact.effect.description}
        </div>
        
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 20px;">
            <div class="stat-card">
                <div class="stat-value">${inventoryItem.quantity}</div>
                <div class="stat-label">In Inventory</div>
            </div>
            <div class="stat-card">
                <div class="stat-value">${artifact.maxStack}</div>
                <div class="stat-label">Max Stack</div>
            </div>
        </div>
        
        <h4 style="margin-bottom: 12px; color: var(--accent-primary);">Use Against Player</h4>
        <div class="input-group" style="margin-bottom: 16px;">
            <input type="text" class="form-input" id="artifactTargetPlayer" placeholder="Enter player username...">
            <button class="btn btn-warning" onclick="useArtifactFromModal('${artifactId}')">Deploy</button>
        </div>
        
        <button class="btn btn-secondary" onclick="closeModal()" style="width: 100%;">Close</button>
    `;
    
    showModal(artifact.name, content);
}

function useArtifactFromModal(artifactId) {
    const targetUsername = document.getElementById('artifactTargetPlayer').value.trim();
    
    if (!targetUsername) {
        addNotification('Please enter a target player username', 'warning');
        return;
    }
    
    if (targetUsername === currentUser.username) {
        addNotification('You cannot use artifacts on yourself!', 'danger');
        return;
    }
    
    if (useArtifactOnPlayer(artifactId, targetUsername)) {
        closeModal();
    }
}

// 4. ADD RANDOM ARTIFACT DISCOVERY
function discoverRandomArtifact() {
    // 5% chance when scouting planets
    if (Math.random() < 0.05) {
        addArtifactToInventory('ancient_alien_pron', 1);
        addNotification('🌟 Discovered Ancient Alien Pron while exploring!', 'success');
    }
}

// 5. HOOK INTO GAME LOOP
// Add to existing game loop (around setInterval)
setInterval(() => {
    updateActiveEffects();
}, 60000); // Check every minute

