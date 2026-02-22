// ==================== BOUNTY SYSTEM ====================
// Complete bounty hunting system for Fractured Universe
// Allows players to place bounties on enemies and collect rewards

// Add this to your game's JavaScript section

// ==================== BOUNTY DATA STRUCTURE ====================

const BOUNTY_CONFIG = {
    minimumBounty: 10000,           // Minimum credits to place bounty
    maximumBounty: 1000000000,      // Maximum credits per bounty (1 BILLION)
    bountyFee: 0.10,                // 10% fee for placing bounty
    hunterReward: 0.90,             // 90% goes to hunter (10% server fee)
    bountyExpiration: 604800000,    // 7 days in milliseconds
    minAttackValue: 5000,           // Minimum damage/value to claim bounty
    cooldownPeriod: 86400000        // 24 hours between placing bounties on same player
};

// ==================== BOUNTY CLASS ====================

class BountySystem {
    constructor() {
        this.activeBounties = new Map(); // targetUsername -> bounty data
        this.bountyHistory = [];
        this.playerCooldowns = new Map(); // playerUsername -> Map of targets with cooldown
    }
    
    // Place a bounty on another player
    placeBounty(targetUsername, amount, reason = '') {
        // Validation
        if (targetUsername === currentUser.username) {
            return { success: false, error: 'Cannot place bounty on yourself' };
        }
        
        if (amount < BOUNTY_CONFIG.minimumBounty) {
            return { success: false, error: `Minimum bounty is ${formatNumber(BOUNTY_CONFIG.minimumBounty)} credits` };
        }
        
        if (amount > BOUNTY_CONFIG.maximumBounty) {
            return { success: false, error: `Maximum bounty is ${formatNumber(BOUNTY_CONFIG.maximumBounty)} credits` };
        }
        
        // Check if player has enough credits
        const totalCost = amount + Math.floor(amount * BOUNTY_CONFIG.bountyFee);
        if (gameState.resources.credits < totalCost) {
            return { success: false, error: `Insufficient credits. Need ${formatNumber(totalCost)} (includes 10% fee)` };
        }
        
        // Check cooldown
        if (this.isOnCooldown(currentUser.username, targetUsername)) {
            const cooldownEnd = this.getCooldownEnd(currentUser.username, targetUsername);
            const timeLeft = cooldownEnd - Date.now();
            const hoursLeft = Math.ceil(timeLeft / (1000 * 60 * 60));
            return { success: false, error: `Cooldown active. ${hoursLeft} hours remaining before you can place another bounty on this player.` };
        }
        
        // Deduct credits
        gameState.resources.credits -= totalCost;
        updateResourcesDisplay();
        
        // Create or update bounty
        const existingBounty = this.activeBounties.get(targetUsername);
        
        const bountyData = {
            id: 'bounty_' + Date.now(),
            target: targetUsername,
            totalReward: existingBounty ? existingBounty.totalReward + amount : amount,
            contributors: existingBounty ? [...existingBounty.contributors] : [],
            createdAt: existingBounty ? existingBounty.createdAt : Date.now(),
            expiresAt: Date.now() + BOUNTY_CONFIG.bountyExpiration,
            reason: reason,
            claims: 0,
            status: 'active'
        };
        
        // Add contributor
        bountyData.contributors.push({
            username: currentUser.username,
            amount: amount,
            timestamp: Date.now(),
            reason: reason
        });
        
        this.activeBounties.set(targetUsername, bountyData);
        
        // Set cooldown
        this.setCooldown(currentUser.username, targetUsername);
        
        // Broadcast bounty placement
        if (typeof multiplayerClient !== 'undefined' && multiplayerClient.connected) {
            multiplayerClient.send({
                type: 'bounty_placed',
                target: targetUsername,
                amount: amount,
                placer: currentUser.username
            });
        }
        
        // Add to history
        this.addToHistory({
            type: 'placed',
            placer: currentUser.username,
            target: targetUsername,
            amount: amount,
            timestamp: Date.now()
        });
        
        addNotification(`Bounty of ${formatNumber(amount)} credits placed on ${targetUsername}!`, 'warning');
        
        return { 
            success: true, 
            bountyId: bountyData.id,
            totalReward: bountyData.totalReward,
            fee: Math.floor(amount * BOUNTY_CONFIG.bountyFee)
        };
    }
    
    // Claim bounty after attacking target
    claimBounty(targetUsername, attackValue) {
        const bounty = this.activeBounties.get(targetUsername);
        
        if (!bounty) {
            return { success: false, error: 'No active bounty on this player' };
        }
        
        if (bounty.status !== 'active') {
            return { success: false, error: 'Bounty is no longer active' };
        }
        
        if (attackValue < BOUNTY_CONFIG.minAttackValue) {
            return { success: false, error: `Attack value must be at least ${formatNumber(BOUNTY_CONFIG.minAttackValue)}` };
        }
        
        // Check if bounty has expired
        if (Date.now() > bounty.expiresAt) {
            this.expireBounty(targetUsername);
            return { success: false, error: 'Bounty has expired' };
        }
        
        // Calculate reward (90% to hunter, 10% server fee)
        const reward = Math.floor(bounty.totalReward * BOUNTY_CONFIG.hunterReward);
        
        // Award credits to hunter
        gameState.resources.credits += reward;
        updateResourcesDisplay();
        
        // Update bounty status
        bounty.status = 'claimed';
        bounty.claimedBy = currentUser.username;
        bounty.claimedAt = Date.now();
        bounty.attackValue = attackValue;
        
        // Remove from active bounties
        this.activeBounties.delete(targetUsername);
        
        // Add to history
        this.addToHistory({
            type: 'claimed',
            hunter: currentUser.username,
            target: targetUsername,
            reward: reward,
            attackValue: attackValue,
            timestamp: Date.now()
        });
        
        // Broadcast bounty claim
        if (typeof multiplayerClient !== 'undefined' && multiplayerClient.connected) {
            multiplayerClient.send({
                type: 'bounty_claimed',
                target: targetUsername,
                hunter: currentUser.username,
                reward: reward
            });
        }
        
        addNotification(`Bounty claimed! Earned ${formatNumber(reward)} credits!`, 'success');
        
        // Notify contributors
        bounty.contributors.forEach(contributor => {
            if (contributor.username !== currentUser.username) {
                // Send notification to contributor
                addNotification(`Your bounty on ${targetUsername} was claimed by ${currentUser.username}`, 'info');
            }
        });
        
        return { 
            success: true, 
            reward: reward,
            bountyData: bounty
        };
    }
    
    // Cancel a bounty (only contributor can cancel their portion)
    cancelBounty(targetUsername) {
        const bounty = this.activeBounties.get(targetUsername);
        
        if (!bounty) {
            return { success: false, error: 'No active bounty found' };
        }
        
        // Find contributor's contribution
        const contributorIndex = bounty.contributors.findIndex(c => c.username === currentUser.username);
        
        if (contributorIndex === -1) {
            return { success: false, error: 'You have not contributed to this bounty' };
        }
        
        const contribution = bounty.contributors[contributorIndex];
        
        // Refund 50% (penalty for cancelling)
        const refund = Math.floor(contribution.amount * 0.5);
        gameState.resources.credits += refund;
        updateResourcesDisplay();
        
        // Remove contribution
        bounty.contributors.splice(contributorIndex, 1);
        bounty.totalReward -= contribution.amount;
        
        // If no more contributors, remove bounty
        if (bounty.contributors.length === 0) {
            this.activeBounties.delete(targetUsername);
        }
        
        addNotification(`Bounty cancelled. Refunded ${formatNumber(refund)} credits (50% penalty)`, 'warning');
        
        return { success: true, refund: refund };
    }
    
    // Expire a bounty
    expireBounty(targetUsername) {
        const bounty = this.activeBounties.get(targetUsername);
        
        if (!bounty) return;
        
        // Refund 75% to all contributors
        bounty.contributors.forEach(contributor => {
            const refund = Math.floor(contributor.amount * 0.75);
            
            // In multiplayer, this would notify the player
            // For now, we'll just log it
            console.log(`Bounty expired. ${contributor.username} refunded ${refund} credits`);
            
            // If it's current user, refund now
            if (contributor.username === currentUser.username) {
                gameState.resources.credits += refund;
                updateResourcesDisplay();
                addNotification(`Bounty on ${targetUsername} expired. Refunded ${formatNumber(refund)} credits (75%)`, 'info');
            }
        });
        
        bounty.status = 'expired';
        this.activeBounties.delete(targetUsername);
        
        this.addToHistory({
            type: 'expired',
            target: targetUsername,
            timestamp: Date.now()
        });
    }
    
    // Check all active bounties for expiration
    checkExpirations() {
        const now = Date.now();
        
        this.activeBounties.forEach((bounty, targetUsername) => {
            if (now > bounty.expiresAt) {
                this.expireBounty(targetUsername);
            }
        });
    }
    
    // Cooldown management
    isOnCooldown(placerUsername, targetUsername) {
        if (!this.playerCooldowns.has(placerUsername)) {
            return false;
        }
        
        const cooldowns = this.playerCooldowns.get(placerUsername);
        const cooldownEnd = cooldowns.get(targetUsername);
        
        if (!cooldownEnd) {
            return false;
        }
        
        return Date.now() < cooldownEnd;
    }
    
    getCooldownEnd(placerUsername, targetUsername) {
        if (!this.playerCooldowns.has(placerUsername)) {
            return 0;
        }
        
        const cooldowns = this.playerCooldowns.get(placerUsername);
        return cooldowns.get(targetUsername) || 0;
    }
    
    setCooldown(placerUsername, targetUsername) {
        if (!this.playerCooldowns.has(placerUsername)) {
            this.playerCooldowns.set(placerUsername, new Map());
        }
        
        const cooldowns = this.playerCooldowns.get(placerUsername);
        cooldowns.set(targetUsername, Date.now() + BOUNTY_CONFIG.cooldownPeriod);
    }
    
    // Get all active bounties
    getActiveBounties() {
        return Array.from(this.activeBounties.values());
    }
    
    // Get bounty on specific player
    getBountyOnPlayer(targetUsername) {
        return this.activeBounties.get(targetUsername);
    }
    
    // Get top bounties
    getTopBounties(limit = 10) {
        const bounties = this.getActiveBounties();
        return bounties
            .sort((a, b) => b.totalReward - a.totalReward)
            .slice(0, limit);
    }
    
    // Add to history
    addToHistory(entry) {
        this.bountyHistory.unshift(entry);
        
        // Keep only last 100 entries
        if (this.bountyHistory.length > 100) {
            this.bountyHistory = this.bountyHistory.slice(0, 100);
        }
    }
    
    // Get history
    getHistory(limit = 20) {
        return this.bountyHistory.slice(0, limit);
    }
}

// Initialize bounty system
const bountySystem = new BountySystem();

// ==================== UI FUNCTIONS ====================

function updateBountyBoardUI() {
    const container = document.getElementById('bountyBoard');
    if (!container) return;
    
    const bounties = bountySystem.getActiveBounties();
    
    if (bounties.length === 0) {
        container.innerHTML = '<div class="empty-state"><div class="empty-state-text">No active bounties</div><div class="empty-state-subtext">Be the first to place a bounty!</div></div>';
        return;
    }
    
    const html = bounties
        .sort((a, b) => b.totalReward - a.totalReward)
        .map(bounty => {
            const timeLeft = bounty.expiresAt - Date.now();
            const daysLeft = Math.floor(timeLeft / (1000 * 60 * 60 * 24));
            const hoursLeft = Math.floor((timeLeft % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            
            return `
                <div class="bounty-card" onclick="showBountyDetails('${bounty.target}')">
                    <div class="bounty-header">
                        <div class="bounty-target">
                            <div class="bounty-wanted">WANTED</div>
                            <div class="bounty-target-name">${bounty.target}</div>
                        </div>
                        <div class="bounty-reward">
                            <div class="bounty-reward-label">Reward</div>
                            <div class="bounty-reward-amount">${formatNumber(bounty.totalReward)}</div>
                            <div class="bounty-reward-currency">Credits</div>
                        </div>
                    </div>
                    <div class="bounty-info">
                        <div class="bounty-stat">
                            <span class="bounty-stat-label">Contributors:</span>
                            <span class="bounty-stat-value">${bounty.contributors.length}</span>
                        </div>
                        <div class="bounty-stat">
                            <span class="bounty-stat-label">Time Left:</span>
                            <span class="bounty-stat-value">${daysLeft}d ${hoursLeft}h</span>
                        </div>
                    </div>
                    ${bounty.reason ? `<div class="bounty-reason">"${bounty.reason}"</div>` : ''}
                </div>
            `;
        }).join('');
    
    container.innerHTML = html;
}

function showBountyDetails(targetUsername) {
    const bounty = bountySystem.getBountyOnPlayer(targetUsername);
    
    if (!bounty) {
        addNotification('Bounty not found', 'danger');
        return;
    }
    
    const timeLeft = bounty.expiresAt - Date.now();
    const daysLeft = Math.floor(timeLeft / (1000 * 60 * 60 * 24));
    const hoursLeft = Math.floor((timeLeft % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    
    const userContribution = bounty.contributors.find(c => c.username === currentUser.username);
    
    const content = `
        <div class="bounty-details">
            <div class="bounty-poster">
                <div class="bounty-wanted-large">WANTED</div>
                <div class="bounty-target-large">${bounty.target}</div>
                <div class="bounty-reward-large">
                    <div class="bounty-reward-amount-large">${formatNumber(bounty.totalReward)}</div>
                    <div class="bounty-reward-label">CREDITS REWARD</div>
                </div>
            </div>
            
            <div class="bounty-details-grid">
                <div class="stat-card">
                    <div class="stat-value">${bounty.contributors.length}</div>
                    <div class="stat-label">Contributors</div>
                </div>
                <div class="stat-card">
                    <div class="stat-value">${daysLeft}d ${hoursLeft}h</div>
                    <div class="stat-label">Time Remaining</div>
                </div>
                <div class="stat-card">
                    <div class="stat-value">${formatNumber(Math.floor(bounty.totalReward * BOUNTY_CONFIG.hunterReward))}</div>
                    <div class="stat-label">Hunter Gets (90%)</div>
                </div>
            </div>
            
            ${bounty.reason ? `
                <div class="bounty-reason-section">
                    <strong>Reason:</strong>
                    <p>"${bounty.reason}"</p>
                </div>
            ` : ''}
            
            <div class="bounty-contributors-section">
                <h4 style="margin-bottom: 12px;">Contributors</h4>
                ${bounty.contributors.map(c => `
                    <div class="contributor-item">
                        <span class="contributor-name">${c.username}</span>
                        <span class="contributor-amount">${formatNumber(c.amount)} credits</span>
                    </div>
                `).join('')}
            </div>
            
            <div class="bounty-actions" style="margin-top: 24px; display: flex; gap: 12px;">
                ${bounty.target !== currentUser.username ? `
                    <button class="btn btn-warning" onclick="showAddToBountyModal('${bounty.target}')" style="flex: 1;">
                        Add to Bounty
                    </button>
                ` : ''}
                ${userContribution ? `
                    <button class="btn btn-danger" onclick="cancelBountyConfirm('${bounty.target}')" style="flex: 1;">
                        Cancel My Contribution (50% refund)
                    </button>
                ` : ''}
                <button class="btn btn-secondary" onclick="closeModal()" style="flex: 1;">Close</button>
            </div>
        </div>
    `;
    
    showModal('Bounty Details', content);
}

function showPlaceBountyModal() {
    const content = `
        <div class="form-group">
            <label class="form-label">Target Player</label>
            <input type="text" class="form-input" id="bountyTargetPlayer" placeholder="Enter player username...">
        </div>
        
        <div class="form-group">
            <label class="form-label">Bounty Amount (Credits)</label>
            <input type="number" class="form-input" id="bountyAmount" min="${BOUNTY_CONFIG.minimumBounty}" max="${BOUNTY_CONFIG.maximumBounty}" value="${BOUNTY_CONFIG.minimumBounty}">
            <div style="font-size: 12px; color: var(--text-secondary); margin-top: 6px;">
                Min: ${formatNumber(BOUNTY_CONFIG.minimumBounty)} | Max: ${formatNumber(BOUNTY_CONFIG.maximumBounty)}
            </div>
        </div>
        
        <div class="form-group">
            <label class="form-label">Reason (Optional)</label>
            <textarea class="form-input" id="bountyReason" placeholder="Why are you placing this bounty?" rows="3" maxlength="200"></textarea>
        </div>
        
        <div class="card" style="margin-bottom: 20px; background: rgba(255, 170, 0, 0.1); border-color: var(--accent-warning);">
            <strong>📋 Bounty System Rules:</strong>
            <ul style="margin: 8px 0 0 20px; font-size: 13px; line-height: 1.6;">
                <li>10% placement fee (non-refundable)</li>
                <li>Hunter receives 90% of bounty on successful claim</li>
                <li>24-hour cooldown between bounties on same player</li>
                <li>Bounties expire after 7 days (75% refund)</li>
                <li>Can cancel for 50% refund before claimed</li>
            </ul>
        </div>
        
        <div id="bountyCostPreview" style="margin-bottom: 16px;"></div>
        
        <button class="btn btn-warning" onclick="placeBountyFromModal()" style="width: 100%;">
            Place Bounty
        </button>
    `;
    
    showModal('Place Bounty', content);
    
    // Add event listener for amount changes
    setTimeout(() => {
        const amountInput = document.getElementById('bountyAmount');
        if (amountInput) {
            amountInput.addEventListener('input', updateBountyCostPreview);
            updateBountyCostPreview();
        }
    }, 100);
}

function updateBountyCostPreview() {
    const amount = parseInt(document.getElementById('bountyAmount').value) || 0;
    const fee = Math.floor(amount * BOUNTY_CONFIG.bountyFee);
    const total = amount + fee;
    
    const preview = document.getElementById('bountyCostPreview');
    if (preview) {
        preview.innerHTML = `
            <div class="card">
                <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                    <span>Bounty Amount:</span>
                    <strong>${formatNumber(amount)} credits</strong>
                </div>
                <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                    <span>Placement Fee (10%):</span>
                    <strong style="color: var(--accent-warning);">${formatNumber(fee)} credits</strong>
                </div>
                <div style="display: flex; justify-content: space-between; padding-top: 8px; border-top: 1px solid var(--border-secondary);">
                    <span><strong>Total Cost:</strong></span>
                    <strong style="color: var(--accent-danger); font-size: 18px;">${formatNumber(total)} credits</strong>
                </div>
            </div>
        `;
    }
}

function placeBountyFromModal() {
    const target = document.getElementById('bountyTargetPlayer').value.trim();
    const amount = parseInt(document.getElementById('bountyAmount').value);
    const reason = document.getElementById('bountyReason').value.trim();
    
    if (!target) {
        addNotification('Please enter a target player', 'warning');
        return;
    }
    
    if (!amount || amount < BOUNTY_CONFIG.minimumBounty) {
        addNotification(`Minimum bounty is ${formatNumber(BOUNTY_CONFIG.minimumBounty)} credits`, 'warning');
        return;
    }
    
    const result = bountySystem.placeBounty(target, amount, reason);
    
    if (result.success) {
        closeModal();
        updateBountyBoardUI();
        addNotification(`Bounty placed! Total reward: ${formatNumber(result.totalReward)} credits`, 'success');
    } else {
        addNotification(result.error, 'danger');
    }
}

function showAddToBountyModal(targetUsername) {
    closeModal();
    
    const bounty = bountySystem.getBountyOnPlayer(targetUsername);
    
    const content = `
        <p style="margin-bottom: 20px;">Add to the existing bounty on <strong style="color: var(--accent-primary);">${targetUsername}</strong></p>
        
        <div class="card" style="margin-bottom: 20px;">
            <div style="display: flex; justify-content: space-between;">
                <span>Current Bounty:</span>
                <strong style="color: var(--accent-warning);">${formatNumber(bounty.totalReward)} credits</strong>
            </div>
        </div>
        
        <div class="form-group">
            <label class="form-label">Additional Amount (Credits)</label>
            <input type="number" class="form-input" id="addBountyAmount" min="${BOUNTY_CONFIG.minimumBounty}" max="${BOUNTY_CONFIG.maximumBounty}" value="${BOUNTY_CONFIG.minimumBounty}">
        </div>
        
        <div class="form-group">
            <label class="form-label">Reason (Optional)</label>
            <textarea class="form-input" id="addBountyReason" placeholder="Why are you adding to this bounty?" rows="2" maxlength="200"></textarea>
        </div>
        
        <div id="addBountyCostPreview" style="margin-bottom: 16px;"></div>
        
        <button class="btn btn-warning" onclick="addToBountyFromModal('${targetUsername}')" style="width: 100%;">
            Add to Bounty
        </button>
    `;
    
    showModal('Add to Bounty', content);
    
    setTimeout(() => {
        const amountInput = document.getElementById('addBountyAmount');
        if (amountInput) {
            amountInput.addEventListener('input', () => {
                const amount = parseInt(amountInput.value) || 0;
                const fee = Math.floor(amount * BOUNTY_CONFIG.bountyFee);
                const total = amount + fee;
                const newTotal = bounty.totalReward + amount;
                
                const preview = document.getElementById('addBountyCostPreview');
                if (preview) {
                    preview.innerHTML = `
                        <div class="card">
                            <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                                <span>Your Addition:</span>
                                <strong>${formatNumber(amount)} credits</strong>
                            </div>
                            <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                                <span>Placement Fee (10%):</span>
                                <strong style="color: var(--accent-warning);">${formatNumber(fee)} credits</strong>
                            </div>
                            <div style="display: flex; justify-content: space-between; margin-bottom: 8px; padding-top: 8px; border-top: 1px solid var(--border-secondary);">
                                <span>Total Cost:</span>
                                <strong style="color: var(--accent-danger);">${formatNumber(total)} credits</strong>
                            </div>
                            <div style="display: flex; justify-content: space-between; padding-top: 8px; border-top: 1px solid var(--border-secondary);">
                                <span><strong>New Bounty Total:</strong></span>
                                <strong style="color: var(--accent-success); font-size: 18px;">${formatNumber(newTotal)} credits</strong>
                            </div>
                        </div>
                    `;
                }
            });
            amountInput.dispatchEvent(new Event('input'));
        }
    }, 100);
}

function addToBountyFromModal(targetUsername) {
    const amount = parseInt(document.getElementById('addBountyAmount').value);
    const reason = document.getElementById('addBountyReason').value.trim();
    
    const result = bountySystem.placeBounty(targetUsername, amount, reason);
    
    if (result.success) {
        closeModal();
        updateBountyBoardUI();
    } else {
        addNotification(result.error, 'danger');
    }
}

function cancelBountyConfirm(targetUsername) {
    if (!confirm('Cancel your contribution to this bounty? You will receive a 50% refund.')) {
        return;
    }
    
    const result = bountySystem.cancelBounty(targetUsername);
    
    if (result.success) {
        closeModal();
        updateBountyBoardUI();
    } else {
        addNotification(result.error, 'danger');
    }
}

// Hook into attack system to allow bounty claiming
function handleAttackWithBounty(targetUsername, attackValue) {
    // First, process the normal attack
    // ... your existing attack code ...
    
    // Then check if there's a bounty
    const bounty = bountySystem.getBountyOnPlayer(targetUsername);
    
    if (bounty && attackValue >= BOUNTY_CONFIG.minAttackValue) {
        // Show bounty claim option
        setTimeout(() => {
            const claim = confirm(`There is a bounty on ${targetUsername}! Claim ${formatNumber(Math.floor(bounty.totalReward * BOUNTY_CONFIG.hunterReward))} credits?`);
            
            if (claim) {
                const result = bountySystem.claimBounty(targetUsername, attackValue);
                if (result.success) {
                    updateBountyBoardUI();
                }
            }
        }, 1000);
    }
}

// Check for expired bounties every minute
setInterval(() => {
    bountySystem.checkExpirations();
    updateBountyBoardUI();
}, 60000);

// ==================== EXPORT ====================
// Make bounty system available globally
window.bountySystem = bountySystem;

console.log('✅ Bounty System loaded');
