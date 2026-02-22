// ==================== BOUNTIES BUTTON & PANEL PATCH ====================
// Add this to your index.html to show active bounties with a dedicated button

// ==================== HTML ADDITIONS ====================

// Add this to your navigation panel (find the other nav-tab elements and add alongside them):
/*
<div class="nav-tab" onclick="switchTab('bounties')" id="bountiesTab">
    <span class="nav-icon">🎯</span>
    <span>Bounties</span>
    <span class="bounty-count-badge" id="bountyCountBadge" style="display: none;">0</span>
</div>
*/

// Add this to your content sections (find the other content-section elements and add this):
/*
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
*/

// ==================== CSS ADDITIONS ====================
/*
<style>
.bounty-count-badge {
    position: absolute;
    top: 8px;
    right: 8px;
    min-width: 20px;
    height: 20px;
    background: linear-gradient(135deg, #ffaa00, #cc8800);
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 11px;
    font-weight: 700;
    padding: 0 6px;
    box-shadow: 0 0 15px rgba(255, 170, 0, 0.6);
    animation: pulseBadge 2s ease-in-out infinite;
}

@keyframes pulseBadge {
    0%, 100% {
        transform: scale(1);
        box-shadow: 0 0 15px rgba(255, 170, 0, 0.6);
    }
    50% {
        transform: scale(1.1);
        box-shadow: 0 0 25px rgba(255, 170, 0, 0.9);
    }
}

.bounty-stats-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 20px;
}

.bounty-list-item {
    background: linear-gradient(135deg, rgba(255, 170, 0, 0.1), rgba(204, 119, 0, 0.05));
    border: 2px solid var(--accent-warning);
    border-radius: 12px;
    padding: 24px;
    margin-bottom: 16px;
    cursor: pointer;
    transition: all 0.3s;
    position: relative;
    overflow: hidden;
}

.bounty-list-item::before {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, transparent, rgba(255, 170, 0, 0.2), transparent);
    animation: shimmer 3s infinite;
}

@keyframes shimmer {
    0% { left: -100%; }
    100% { left: 100%; }
}

.bounty-list-item:hover {
    border-color: gold;
    box-shadow: 0 0 30px rgba(255, 170, 0, 0.5);
    transform: translateY(-4px);
}

.bounty-list-item.mega-bounty {
    border-color: gold;
    background: linear-gradient(135deg, rgba(255, 215, 0, 0.2), rgba(255, 170, 0, 0.1));
    box-shadow: 0 0 20px rgba(255, 215, 0, 0.4);
}

.bounty-header-row {
    display: flex;
    justify-content: space-between;
    align-items: start;
    margin-bottom: 16px;
}

.bounty-target-info {
    flex: 1;
}

.bounty-wanted-tag {
    display: inline-block;
    background: linear-gradient(135deg, var(--accent-danger), #cc1144);
    padding: 4px 12px;
    border-radius: 4px;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 2px;
    margin-bottom: 8px;
}

.bounty-target-name {
    font-size: 28px;
    font-weight: 900;
    font-family: 'Orbitron', sans-serif;
    color: var(--text-primary);
    margin-bottom: 4px;
}

.bounty-reward-box {
    background: rgba(0, 0, 0, 0.4);
    border: 2px solid gold;
    border-radius: 8px;
    padding: 16px 24px;
    text-align: right;
    min-width: 200px;
}

.bounty-reward-label {
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 1.5px;
    color: var(--text-secondary);
    margin-bottom: 6px;
}

.bounty-reward-amount {
    font-size: 32px;
    font-weight: 900;
    font-family: 'Orbitron', sans-serif;
    background: linear-gradient(135deg, gold, orange);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    line-height: 1;
}

.bounty-reward-hunter {
    font-size: 11px;
    color: var(--text-muted);
    margin-top: 6px;
}

.bounty-details-row {
    display: flex;
    gap: 24px;
    padding: 16px 0;
    border-top: 1px solid var(--border-secondary);
}

.bounty-detail-item {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 14px;
    color: var(--text-secondary);
}

.bounty-detail-icon {
    font-size: 18px;
}

.bounty-detail-value {
    font-weight: 700;
    color: var(--text-primary);
}

.bounty-actions {
    display: flex;
    gap: 12px;
    margin-top: 16px;
}

.bounty-mega-badge {
    position: absolute;
    top: 16px;
    right: 16px;
    background: linear-gradient(135deg, gold, orange);
    color: black;
    padding: 6px 16px;
    border-radius: 20px;
    font-size: 11px;
    font-weight: 900;
    letter-spacing: 1px;
    box-shadow: 0 0 20px rgba(255, 215, 0, 0.6);
    animation: megaPulse 2s ease-in-out infinite;
}

@keyframes megaPulse {
    0%, 100% {
        transform: scale(1);
        box-shadow: 0 0 20px rgba(255, 215, 0, 0.6);
    }
    50% {
        transform: scale(1.05);
        box-shadow: 0 0 30px rgba(255, 215, 0, 0.9);
    }
}

.filter-active {
    background: linear-gradient(135deg, var(--accent-warning), #cc8800) !important;
    border-color: var(--accent-warning) !important;
}
</style>
*/

// ==================== JAVASCRIPT FUNCTIONS ====================

// Update bounty count badge
function updateBountyCountBadge() {
    const badge = document.getElementById('bountyCountBadge');
    const count = bountySystem.getActiveBounties().length;
    
    if (count > 0) {
        badge.textContent = count;
        badge.style.display = 'flex';
    } else {
        badge.style.display = 'none';
    }
}

// Update bounty statistics
function updateBountyStatistics() {
    const bounties = bountySystem.getActiveBounties();
    
    // Total active bounties
    document.getElementById('totalActiveBounties').textContent = bounties.length;
    
    // Total bounty value
    const totalValue = bounties.reduce((sum, b) => sum + b.totalReward, 0);
    document.getElementById('totalBountyValue').textContent = formatNumber(totalValue);
    
    // Highest bounty
    const highest = bounties.length > 0 
        ? Math.max(...bounties.map(b => b.totalReward))
        : 0;
    document.getElementById('highestBounty').textContent = formatNumber(highest);
    
    // My bounties count
    const myBounties = bounties.filter(b => 
        b.contributors.some(c => c.username === currentUser.username)
    ).length;
    document.getElementById('myBountiesCount').textContent = myBounties;
    
    // Update badge
    updateBountyCountBadge();
}

// Display active bounties list
function displayActiveBounties(filter = 'all', searchTerm = '') {
    const container = document.getElementById('activeBountiesList');
    const emptyState = document.getElementById('emptyBountiesState');
    let bounties = bountySystem.getActiveBounties();
    
    // Apply filters
    if (filter === 'high') {
        bounties = bounties.filter(b => b.totalReward >= 100000);
    } else if (filter === 'mine') {
        bounties = bounties.filter(b => 
            b.contributors.some(c => c.username === currentUser.username)
        );
    }
    
    // Apply search
    if (searchTerm) {
        bounties = bounties.filter(b => 
            b.target.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }
    
    // Sort by value (highest first)
    bounties.sort((a, b) => b.totalReward - a.totalReward);
    
    // Show/hide empty state
    if (bounties.length === 0) {
        container.style.display = 'none';
        emptyState.style.display = 'block';
        return;
    }
    
    container.style.display = 'block';
    emptyState.style.display = 'none';
    
    // Build HTML
    const html = bounties.map(bounty => {
        const timeLeft = bounty.expiresAt - Date.now();
        const daysLeft = Math.floor(timeLeft / (1000 * 60 * 60 * 24));
        const hoursLeft = Math.floor((timeLeft % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const hunterReward = Math.floor(bounty.totalReward * 0.90);
        const isMegaBounty = bounty.totalReward >= 1000000; // 1M+ is mega
        const isMyBounty = bounty.contributors.some(c => c.username === currentUser.username);
        
        return `
            <div class="bounty-list-item ${isMegaBounty ? 'mega-bounty' : ''}" 
                 onclick="showBountyDetailsModal('${bounty.target}')">
                
                ${isMegaBounty ? '<div class="bounty-mega-badge">⭐ MEGA BOUNTY</div>' : ''}
                
                <div class="bounty-header-row">
                    <div class="bounty-target-info">
                        <div class="bounty-wanted-tag">WANTED</div>
                        <div class="bounty-target-name">${bounty.target}</div>
                        ${bounty.reason ? `<div style="color: var(--text-secondary); font-size: 14px; font-style: italic; margin-top: 6px;">"${bounty.reason}"</div>` : ''}
                    </div>
                    
                    <div class="bounty-reward-box">
                        <div class="bounty-reward-label">Total Bounty</div>
                        <div class="bounty-reward-amount">${formatNumber(bounty.totalReward)}</div>
                        <div class="bounty-reward-hunter">Hunter gets: ${formatNumber(hunterReward)} credits</div>
                    </div>
                </div>
                
                <div class="bounty-details-row">
                    <div class="bounty-detail-item">
                        <span class="bounty-detail-icon">👥</span>
                        <span class="bounty-detail-value">${bounty.contributors.length}</span>
                        <span>Contributor${bounty.contributors.length !== 1 ? 's' : ''}</span>
                    </div>
                    
                    <div class="bounty-detail-item">
                        <span class="bounty-detail-icon">⏰</span>
                        <span class="bounty-detail-value">${daysLeft}d ${hoursLeft}h</span>
                        <span>Remaining</span>
                    </div>
                    
                    <div class="bounty-detail-item">
                        <span class="bounty-detail-icon">💰</span>
                        <span class="bounty-detail-value">${formatNumber(hunterReward)}</span>
                        <span>Reward (90%)</span>
                    </div>
                    
                    ${isMyBounty ? `
                    <div class="bounty-detail-item" style="color: var(--accent-warning);">
                        <span class="bounty-detail-icon">✓</span>
                        <span class="bounty-detail-value">Your Bounty</span>
                    </div>
                    ` : ''}
                </div>
                
                <div class="bounty-actions" onclick="event.stopPropagation()">
                    <button class="btn btn-primary" onclick="showBountyDetailsModal('${bounty.target}')" style="flex: 1;">
                        View Details
                    </button>
                    
                    ${bounty.target !== currentUser.username ? `
                    <button class="btn btn-warning" onclick="showAddToBountyModal('${bounty.target}')" style="flex: 1;">
                        Add to Bounty
                    </button>
                    ` : ''}
                    
                    ${!isMyBounty && bounty.target !== currentUser.username ? `
                    <button class="btn btn-success" onclick="prepareToClaimBounty('${bounty.target}')" style="flex: 1;">
                        Hunt Target
                    </button>
                    ` : ''}
                </div>
            </div>
        `;
    }).join('');
    
    container.innerHTML = html;
}

// Filter bounties
let currentFilter = 'all';
function filterBounties(filter) {
    currentFilter = filter;
    
    // Update button states
    document.querySelectorAll('[id^="filter"]').forEach(btn => {
        btn.classList.remove('filter-active');
    });
    
    if (filter === 'all') document.getElementById('filterAll').classList.add('filter-active');
    if (filter === 'high') document.getElementById('filterHigh').classList.add('filter-active');
    if (filter === 'mine') document.getElementById('filterMine').classList.add('filter-active');
    
    displayActiveBounties(filter);
}

// Search bounties
function searchBounties(term) {
    displayActiveBounties(currentFilter, term);
}

// Prepare to claim bounty (initiates attack)
function prepareToClaimBounty(targetUsername) {
    const bounty = bountySystem.getBountyOnPlayer(targetUsername);
    if (!bounty) {
        addNotification('Bounty not found', 'danger');
        return;
    }
    
    const hunterReward = Math.floor(bounty.totalReward * 0.90);
    
    const content = `
        <div style="text-align: center; padding: 20px;">
            <div style="font-size: 48px; margin-bottom: 16px;">🎯</div>
            <h3 style="margin-bottom: 16px;">Hunt ${targetUsername}?</h3>
            
            <div class="card" style="margin: 20px 0; background: rgba(255, 170, 0, 0.1);">
                <div style="font-size: 14px; color: var(--text-secondary); margin-bottom: 8px;">
                    Bounty Reward
                </div>
                <div style="font-size: 36px; font-weight: 900; color: gold; font-family: 'Orbitron', sans-serif;">
                    ${formatNumber(hunterReward)}
                </div>
                <div style="font-size: 12px; color: var(--text-muted); margin-top: 6px;">
                    Credits (90% of ${formatNumber(bounty.totalReward)})
                </div>
            </div>
            
            <p style="color: var(--text-secondary); margin-bottom: 24px;">
                This will initiate an attack on ${targetUsername}. If successful, you can claim the bounty reward!
            </p>
            
            <div style="display: flex; gap: 12px;">
                <button class="btn btn-success" onclick="initiateHunt('${targetUsername}')" style="flex: 1;">
                    Attack & Hunt
                </button>
                <button class="btn btn-secondary" onclick="closeModal()" style="flex: 1;">
                    Cancel
                </button>
            </div>
        </div>
    `;
    
    showModal('Bounty Hunt', content);
}

// Initiate hunt (attack the target)
function initiateHunt(targetUsername) {
    closeModal();
    
    // Here you would integrate with your combat system
    // For now, we'll show a placeholder
    addNotification(`Initiating attack on ${targetUsername}...`, 'info');
    
    // Switch to combat/attack tab if you have one
    // switchTab('combat');
    
    // You would call your actual combat function here
    // Example: attackPlayer(targetUsername);
}

// Show bounty details modal
function showBountyDetailsModal(targetUsername) {
    showBountyDetails(targetUsername); // Uses existing function from bounty-system.js
}

// Update bounties tab when switching to it
function onBountiesTabActivated() {
    updateBountyStatistics();
    displayActiveBounties();
}

// Modify existing switchTab function to call onBountiesTabActivated
// Add this case to your switchTab function:
/*
case 'bounties':
    onBountiesTabActivated();
    break;
*/

// Auto-refresh bounties every 30 seconds
setInterval(() => {
    const bountiesSection = document.getElementById('bountiesSection');
    if (bountiesSection && bountiesSection.style.display !== 'none') {
        updateBountyStatistics();
        displayActiveBounties(currentFilter);
    }
}, 30000);

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    updateBountyCountBadge();
    
    // Set filter button as active by default
    const filterAll = document.getElementById('filterAll');
    if (filterAll) {
        filterAll.classList.add('filter-active');
    }
});

console.log('✅ Bounties Button & Display System loaded');
