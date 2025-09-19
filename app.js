// Application state and routing
const APP_PREFIX = 'cfo';
const SCENARIO_COST = 5;
const REPORT_COST = 10;

// Check if user is logged in
function isLoggedIn() {
    return localStorage.getItem(`${APP_PREFIX}_isLoggedIn`) === 'true';
}

// Login user
function loginUser(email) {
    localStorage.setItem(`${APP_PREFIX}_isLoggedIn`, 'true');
    localStorage.setItem(`${APP_PREFIX}_userEmail`, email);
    
    // Initialize usage if not exists
    if (!getUsage()) {
        resetUsage();
    }
}

// Logout user
function logoutUser() {
    localStorage.removeItem(`${APP_PREFIX}_isLoggedIn`);
    localStorage.removeItem(`${APP_PREFIX}_userEmail`);
}

// Get financial data
function getFinancialData() {
    const cash = localStorage.getItem(`${APP_PREFIX}_cash`);
    const revenue = localStorage.getItem(`${APP_PREFIX}_revenue`);
    const expenses = localStorage.getItem(`${APP_PREFIX}_expenses`);
    
    if (cash && revenue && expenses) {
        return {
            cash: parseFloat(cash),
            revenue: parseFloat(revenue),
            expenses: parseFloat(expenses)
        };
    }
    
    return null;
}

// Save financial data
function saveFinancialData(cash, revenue, expenses) {
    localStorage.setItem(`${APP_PREFIX}_cash`, cash);
    localStorage.setItem(`${APP_PREFIX}_revenue`, revenue);
    localStorage.setItem(`${APP_PREFIX}_expenses`, expenses);
    
    // Set last updated timestamp
    localStorage.setItem(`${APP_PREFIX}_lastUpdated`, new Date().toISOString());
}

// Get slider limits
function getSliderLimits() {
    const defaults = {
        hire: { min: 0, max: 10, step: 1 },
        marketing: { min: 0, max: 50000, step: 1000 },
        price: { min: 0, max: 50, step: 1 }
    };
    
    try {
        const hire = JSON.parse(localStorage.getItem(`${APP_PREFIX}_limit_hire`)) || defaults.hire;
        const marketing = JSON.parse(localStorage.getItem(`${APP_PREFIX}_limit_marketing`)) || defaults.marketing;
        const price = JSON.parse(localStorage.getItem(`${APP_PREFIX}_limit_price`)) || defaults.price;
        
        return { hire, marketing, price };
    } catch (e) {
        return defaults;
    }
}

// Save slider limits
function saveSliderLimits(limits) {
    localStorage.setItem(`${APP_PREFIX}_limit_hire`, JSON.stringify(limits.hire));
    localStorage.setItem(`${APP_PREFIX}_limit_marketing`, JSON.stringify(limits.marketing));
    localStorage.setItem(`${APP_PREFIX}_limit_price`, JSON.stringify(limits.price));
}

// Get usage data
function getUsage() {
    try {
        return JSON.parse(localStorage.getItem(`${APP_PREFIX}_usage`)) || { scenarios: 0, reports: 0, amount: 0 };
    } catch (e) {
        return { scenarios: 0, reports: 0, amount: 0 };
    }
}

// Update usage data
function updateUsage(type) {
    const usage = getUsage();
    
    if (type === 'scenario') {
        usage.scenarios += 1;
        usage.amount += SCENARIO_COST;
    } else if (type === 'report') {
        usage.reports += 1;
        usage.amount += REPORT_COST;
    }
    
    localStorage.setItem(`${APP_PREFIX}_usage`, JSON.stringify(usage));
    return usage;
}

// Reset usage data
function resetUsage() {
    const usage = { scenarios: 0, reports: 0, amount: 0 };
    localStorage.setItem(`${APP_PREFIX}_usage`, JSON.stringify(usage));
    return usage;
}

// Save scenario
function saveScenario(data) {
    const scenarios = getScenarios();
    const id = Date.now().toString();
    
    const scenario = {
        id,
        timestamp: new Date().toISOString(),
        ...data
    };
    
    scenarios.push(scenario);
    localStorage.setItem(`${APP_PREFIX}_scenarios`, JSON.stringify(scenarios));
    
    return scenario;
}

// Get all scenarios
function getScenarios() {
    try {
        return JSON.parse(localStorage.getItem(`${APP_PREFIX}_scenarios`)) || [];
    } catch (e) {
        return [];
    }
}

// Get scenario by ID
function getScenario(id) {
    const scenarios = getScenarios();
    return scenarios.find(s => s.id === id);
}

// Delete scenario
function deleteScenario(id) {
    let scenarios = getScenarios();
    scenarios = scenarios.filter(s => s.id !== id);
    localStorage.setItem(`${APP_PREFIX}_scenarios`, JSON.stringify(scenarios));
}

// Reset all demo data
function resetDemoData() {
    const keysToKeep = [`${APP_PREFIX}_isLoggedIn`, `${APP_PREFIX}_userEmail`];
    const keys = Object.keys(localStorage);
    
    for (const key of keys) {
        if (key.startsWith(APP_PREFIX) && !keysToKeep.includes(key)) {
            localStorage.removeItem(key);
        }
    }
    
    resetUsage();
    showToast('Demo data has been reset', 'success');
}

// Initialize app
function initApp() {
    // Check authentication on all pages except login and logout
    if (!window.location.pathname.includes('login.html') && 
        !window.location.pathname.includes('logout.html') &&
        !window.location.pathname.includes('about.html') &&
        !isLoggedIn()) {
        window.location.href = 'login.html';
        return;
    }
    
    // Update usage badge if exists
    const usageBadge = document.getElementById('usageBadge');
    if (usageBadge) {
        const usage = getUsage();
        usageBadge.textContent = `Scenarios: ${usage.scenarios} | ₹${usage.amount}`;
    }
    
    // Load financial data if on simulator page
    if (window.location.pathname.includes('simulator.html')) {
        const financialData = getFinancialData();
        if (!financialData) {
            showToast('Please set up your financial data first', 'warning');
            setTimeout(() => {
                window.location.href = 'setup.html';
            }, 2000);
            return;
        }
        
        // Update current financials display
        document.getElementById('currentCash').textContent = formatCurrencyValue(financialData.cash);
        document.getElementById('currentRevenue').textContent = formatCurrencyValue(financialData.revenue);
        document.getElementById('currentExpenses').textContent = formatCurrencyValue(financialData.expenses);
        
        // Calculate and display current runway
        const runway = calculateRunway(financialData.cash, financialData.revenue, financialData.expenses);
        document.getElementById('currentRunway').textContent = typeof runway === 'number' ? 
            `${runway.toFixed(1)} months` : runway;
    }
}

// Calculate runway
function calculateRunway(cash, revenue, expenses) {
    if (expenses <= revenue) {
        return "No burn: runway improving";
    }
    
    const monthlyBurn = expenses - revenue;
    return cash / monthlyBurn;
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', initApp);