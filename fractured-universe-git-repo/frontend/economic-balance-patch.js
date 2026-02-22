// ==================== GAME BALANCE PATCH ====================
// Version 2.0 - Economic Rebalance
// - Maximum bounty increased to 1 BILLION credits
// - Credit generation reduced by 35% across all sources

// ==================== CREDIT GENERATION ADJUSTMENTS ====================

// This patch reduces credit generation by 35% to create a more challenging economy
// Apply this multiplier to ALL credit-generating sources

const ECONOMIC_BALANCE = {
    creditGenerationMultiplier: 0.65,  // 65% = 35% reduction
    originalMultiplier: 1.0,            // For reference
    reductionPercentage: 35,            // 35% reduction
    maxBounty: 1000000000,              // 1 billion credits
    
    // Reason for changes:
    // - Makes credits more valuable
    // - Creates scarcity and strategic resource management
    // - Makes 1 billion bounties truly significant
    // - Encourages player trading and diplomacy
};

// ==================== APPLY TO PLANET PRODUCTION ====================

// Original planet production values (examples):
// Metal mine level 1: 50 credits/hour
// Reactor level 1: 30 credits/hour
// Farm level 1: 40 credits/hour

// New calculation with 35% reduction:
function calculatePlanetCreditProduction(baseProduction) {
    return Math.floor(baseProduction * ECONOMIC_BALANCE.creditGenerationMultiplier);
}

// Example adjustments:
const ADJUSTED_PLANET_PRODUCTION = {
    // Buildings that generate credits
    'Trading Post': {
        level1: Math.floor(100 * 0.65),  // 100 -> 65 credits/hour
        level2: Math.floor(200 * 0.65),  // 200 -> 130 credits/hour
        level3: Math.floor(400 * 0.65),  // 400 -> 260 credits/hour
    },
    'Financial Center': {
        level1: Math.floor(250 * 0.65),  // 250 -> 162 credits/hour
        level2: Math.floor(500 * 0.65),  // 500 -> 325 credits/hour
        level3: Math.floor(1000 * 0.65), // 1000 -> 650 credits/hour
    },
    'Commercial Hub': {
        level1: Math.floor(150 * 0.65),  // 150 -> 97 credits/hour
        level2: Math.floor(300 * 0.65),  // 300 -> 195 credits/hour
        level3: Math.floor(600 * 0.65),  // 600 -> 390 credits/hour
    }
};

// ==================== APPLY TO RACE BONUSES ====================

// Ethereal Race: +15% to all resources (including credits)
// Before: +15% credits
// After: Still +15%, but applied to the already reduced base
// Net effect: Base reduced 35%, then +15% bonus
// Example: 1000 credits/hour -> 650 -> 747.5 (25.25% total reduction)

// Human Race: +20% production speed
// This affects credit generation indirectly through faster building
// No direct change needed, but overall impact is on reduced base

// Race-specific adjustments are automatically applied to reduced base values

// ==================== APPLY TO MISSION REWARDS ====================

const ADJUSTED_MISSION_REWARDS = {
    // Scout system mission
    'scout_system': {
        credits: Math.floor(5000 * 0.65),   // 5000 -> 3250
        metal: 1000,  // Unchanged (only credits reduced)
    },
    
    // Colonize planet mission
    'colonize_planet': {
        credits: Math.floor(10000 * 0.65),  // 10000 -> 6500
        food: 2000,   // Unchanged
    },
    
    // Build ships mission
    'build_ships': {
        credits: Math.floor(8000 * 0.65),   // 8000 -> 5200
        he3: 1500,    // Unchanged
    },
    
    // Complete research mission
    'complete_research': {
        credits: Math.floor(7000 * 0.65),   // 7000 -> 4550
        metal: 1500,  // Unchanged
        he3: 1000,    // Unchanged
    },
    
    // Alliance formed mission
    'alliance_formed': {
        credits: Math.floor(12000 * 0.65),  // 12000 -> 7800
    },
    
    // Victory in battle
    'battle_victory': {
        credits: Math.floor(15000 * 0.65),  // 15000 -> 9750
    },
    
    // Quest completion
    'quest_complete': {
        credits: Math.floor(20000 * 0.65),  // 20000 -> 13000
    }
};

// ==================== APPLY TO STARTING RESOURCES ====================

const ADJUSTED_STARTING_RESOURCES = {
    credits: Math.floor(50000 * 0.65),      // 50000 -> 32500
    metal: 25000,   // Unchanged
    he3: 10000,     // Unchanged
    food: 15000,    // Unchanged
    population: 1000 // Unchanged
};

// ==================== APPLY TO TRADING ====================

// Market prices (selling resources for credits)
const ADJUSTED_MARKET_SELL_PRICES = {
    metal: Math.floor(10 * 0.65),    // 10 -> 6.5 credits per unit
    he3: Math.floor(25 * 0.65),      // 25 -> 16.25 credits per unit
    food: Math.floor(5 * 0.65),      // 5 -> 3.25 credits per unit
};

// Market prices (buying resources with credits)
// These INCREASE because credits are more valuable
const ADJUSTED_MARKET_BUY_PRICES = {
    metal: Math.floor(15 / 0.65),    // 15 -> 23 credits per unit
    he3: Math.floor(40 / 0.65),      // 40 -> 61 credits per unit
    food: Math.floor(8 / 0.65),      // 8 -> 12 credits per unit
};

// ==================== APPLY TO COMBAT REWARDS ====================

function calculateCombatCredits(baseReward, victorShipCount, loserShipCount) {
    // Original formula: baseReward + (shipCount * 100)
    // New formula: Apply 35% reduction
    
    const shipBonus = (victorShipCount + loserShipCount) * 100;
    const totalReward = baseReward + shipBonus;
    
    return Math.floor(totalReward * ECONOMIC_BALANCE.creditGenerationMultiplier);
}

// Example:
// Before: Base 5000 + (10 ships * 100) = 6000 credits
// After: 6000 * 0.65 = 3900 credits

// ==================== APPLY TO AI BOT CREDITS ====================

// AI bots should also have reduced credit generation
const ADJUSTED_BOT_STARTING_CREDITS = Math.floor(50000 * 0.65);  // 32500

function adjustBotCreditIncome(bot) {
    // Reduce bot credit income by 35%
    if (bot.creditIncome) {
        bot.creditIncome = Math.floor(bot.creditIncome * ECONOMIC_BALANCE.creditGenerationMultiplier);
    }
}

// ==================== IMPLEMENTATION FUNCTIONS ====================

// Function to apply adjustments to existing game state
function applyEconomicBalancePatch(gameState) {
    console.log('📊 Applying Economic Balance Patch v2.0');
    console.log('💰 Reducing credit generation by 35%');
    
    // Adjust current credits (optional - only for new games)
    // gameState.resources.credits = Math.floor(gameState.resources.credits * 0.65);
    
    // Adjust planet production
    if (gameState.planets) {
        gameState.planets.forEach(planet => {
            if (planet.production && planet.production.credits) {
                planet.production.credits = Math.floor(
                    planet.production.credits * ECONOMIC_BALANCE.creditGenerationMultiplier
                );
            }
        });
    }
    
    // Note: Building costs remain the same (harder to earn, same cost = more challenging)
    
    console.log('✅ Economic Balance Patch applied');
    return gameState;
}

// Function to calculate adjusted credit rewards
function getAdjustedCreditReward(originalAmount) {
    return Math.floor(originalAmount * ECONOMIC_BALANCE.creditGenerationMultiplier);
}

// ==================== PATCH NOTES ====================

const PATCH_NOTES = {
    version: '2.0',
    date: new Date().toISOString(),
    changes: [
        {
            category: 'Economy',
            changes: [
                'Credit generation reduced by 35% across all sources',
                'Starting credits: 50,000 → 32,500',
                'Mission rewards reduced by 35%',
                'Combat rewards reduced by 35%',
                'Planet production credits reduced by 35%',
                'Market sell prices reduced by 35%',
                'Market buy prices increased by ~54% (inverse)',
            ]
        },
        {
            category: 'Bounties',
            changes: [
                'Maximum bounty increased: 1 million → 1 BILLION credits',
                'Makes mega-bounties possible for high-value targets',
                'Bounty placement fee still 10% (can be up to 100M credits)',
            ]
        },
        {
            category: 'Balance Rationale',
            changes: [
                'Credits now more valuable and scarce',
                'Encourages strategic resource management',
                'Makes large bounties more impactful',
                'Promotes player trading and cooperation',
                'Resource costs unchanged = more challenging gameplay',
            ]
        }
    ]
};

// ==================== RACE-SPECIFIC ADJUSTMENTS ====================

// Apply to race definitions in your main game file
const ADJUSTED_RACE_BONUSES = {
    Human: {
        name: 'Terran Federation',
        bonus: '+20% Production Speed',
        // Production speed affects all resources, including reduced credit generation
        // Net effect: Buildings complete faster, but generate 35% fewer credits
        creditModifier: 0.65,  // Still subject to 35% reduction
    },
    
    Zynthian: {
        name: 'Zynthian Collective',
        bonus: '+25% Research Speed',
        // Research speed doesn't directly affect credits
        // They get reduced credit generation like everyone else
        creditModifier: 0.65,
    },
    
    Kronar: {
        name: 'Kronar Empire',
        bonus: '+30% Combat Power',
        // Combat power affects battle outcomes
        // Combat rewards still reduced by 35%
        creditModifier: 0.65,
    },
    
    Ethereal: {
        name: 'Ethereal Ascendancy',
        bonus: '+15% to All Resources',
        // This includes credits
        // Net effect: Base reduced 35%, then +15% bonus
        // Example: 1000 credits/hour base
        // -> 650 after reduction
        // -> 747.5 after Ethereal bonus
        // = 25.25% total reduction (instead of 35%)
        creditModifier: 0.65 * 1.15,  // = 0.7475
    }
};

// ==================== QUICK REFERENCE TABLE ====================

const CREDIT_GENERATION_COMPARISON = {
    startingCredits: {
        before: 50000,
        after: 32500,
        change: '-35%'
    },
    missionRewards: {
        before: '5,000 - 20,000',
        after: '3,250 - 13,000',
        change: '-35%'
    },
    planetProduction: {
        before: '100 - 1000/hour',
        after: '65 - 650/hour',
        change: '-35%'
    },
    combatRewards: {
        before: '5,000 - 15,000',
        after: '3,250 - 9,750',
        change: '-35%'
    },
    maximumBounty: {
        before: '1,000,000',
        after: '1,000,000,000',
        change: '+999,900%'
    }
};

// ==================== EXPORT ====================

window.ECONOMIC_BALANCE = ECONOMIC_BALANCE;
window.applyEconomicBalancePatch = applyEconomicBalancePatch;
window.getAdjustedCreditReward = getAdjustedCreditReward;
window.ADJUSTED_STARTING_RESOURCES = ADJUSTED_STARTING_RESOURCES;
window.ADJUSTED_MISSION_REWARDS = ADJUSTED_MISSION_REWARDS;
window.PATCH_NOTES = PATCH_NOTES;

console.log('✅ Economic Balance Patch v2.0 loaded');
console.log('💰 Credit generation reduced by 35%');
console.log('🎯 Maximum bounty increased to 1 BILLION credits');
