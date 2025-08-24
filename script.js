// Global application state
window.UBSApp = {
    currentUser: 'John Doe',
    portfolio: JSON.parse(localStorage.getItem('ubs_portfolio')) || [],
    trades: JSON.parse(localStorage.getItem('ubs_trades')) || [],
    cashBalances: JSON.parse(localStorage.getItem('ubs_cash')) || {
        USD: 50000,
        EUR: 0,
        GBP: 0,
        JPY: 0
    },
    
    // Save data to localStorage
    saveData: function() {
        localStorage.setItem('ubs_portfolio', JSON.stringify(this.portfolio));
        localStorage.setItem('ubs_trades', JSON.stringify(this.trades));
        localStorage.setItem('ubs_cash', JSON.stringify(this.cashBalances));
    },
    
    // Get current portfolio value
    getPortfolioValue: function() {
        return this.portfolio.reduce((total, holding) => {
            return total + (holding.shares * holding.currentPrice);
        }, 0);
    },
    
    // Get total gain/loss
    getTotalGainLoss: function() {
        return this.portfolio.reduce((total, holding) => {
            const costBasis = holding.shares * holding.avgCost;
            const currentValue = holding.shares * holding.currentPrice;
            return total + (currentValue - costBasis);
        }, 0);
    },
    
    // Execute a trade
    executeTrade: function(tradeData) {
        const timestamp = new Date().toISOString();
        const trade = {
            ...tradeData,
            timestamp,
            status: 'executed',
            id: 'T' + Date.now()
        };
        
        // Add to trades history
        this.trades.unshift(trade);
        
        // Update portfolio
        this.updatePortfolioFromTrade(trade);
        
        // Update cash balance
        const totalCost = trade.quantity * trade.price + 9.95; // Include commission
        if (trade.action === 'buy') {
            this.cashBalances.USD -= totalCost;
        } else {
            this.cashBalances.USD += (trade.quantity * trade.price - 9.95);
        }
        
        // Save to localStorage
        this.saveData();
        
        return trade;
    },
    
    // Update portfolio based on trade
    updatePortfolioFromTrade: function(trade) {
        const existingHolding = this.portfolio.find(h => h.symbol === trade.symbol);
        
        if (trade.action === 'buy') {
            if (existingHolding) {
                // Update existing holding
                const totalShares = existingHolding.shares + trade.quantity;
                const totalCost = (existingHolding.shares * existingHolding.avgCost) + (trade.quantity * trade.price);
                existingHolding.avgCost = totalCost / totalShares;
                existingHolding.shares = totalShares;
            } else {
                // Add new holding
                this.portfolio.push({
                    symbol: trade.symbol,
                    company: this.getCompanyName(trade.symbol),
                    shares: trade.quantity,
                    avgCost: trade.price,
                    currentPrice: trade.price,
                    lastUpdated: new Date().toISOString()
                });
            }
        } else if (trade.action === 'sell') {
            if (existingHolding) {
                existingHolding.shares -= trade.quantity;
                if (existingHolding.shares <= 0) {
                    // Remove from portfolio if no shares left
                    const index = this.portfolio.indexOf(existingHolding);
                    this.portfolio.splice(index, 1);
                }
            }
        }
    },
    
    // Get company name for symbol
    getCompanyName: function(symbol) {
        const companies = {
            'AAPL': 'Apple Inc.',
            'GOOGL': 'Alphabet Inc.',
            'MSFT': 'Microsoft Corp.',
            'TSLA': 'Tesla Inc.',
            'AMZN': 'Amazon.com Inc.',
            'NFLX': 'Netflix Inc.',
            'META': 'Meta Platforms Inc.',
            'NVDA': 'NVIDIA Corp.',
            'AMD': 'Advanced Micro Devices',
            'INTC': 'Intel Corp.'
        };
        return companies[symbol] || `${symbol} Corp.`;
    }
};

// Utility functions
function formatCurrency(amount, currency = 'USD') {
    const symbols = { USD: '$', EUR: '€', GBP: '£', JPY: '¥' };
    return `${symbols[currency] || '$'}${Math.abs(amount).toLocaleString('en-US', {
        minimumFractionDigits: currency === 'JPY' ? 0 : 2,
        maximumFractionDigits: currency === 'JPY' ? 0 : 2
    })}`;
}

function formatPercent(value) {
    return `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`;
}

function getChangeClass(value) {
    return value > 0 ? 'positive' : value < 0 ? 'negative' : 'neutral';
}

function showNotification(message, type = 'success') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 2rem;
        background: ${type === 'success' ? '#27ae60' : '#e74c3c'};
        color: white;
        border-radius: 4px;
        z-index: 1000;
        animation: slideIn 0.3s ease-out;
    `;
    
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-out';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Add CSS for notifications
const notificationStyles = document.createElement('style');
notificationStyles.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
`;
document.head.appendChild(notificationStyles);

// Initialize app when page loads
document.addEventListener('DOMContentLoaded', function() {
    console.log('UBS Portfolio System initialized');
    
    // Set current date as default for trade forms
    const dateInputs = document.querySelectorAll('input[type="date"]');
    const today = new Date().toISOString().split('T')[0];
    dateInputs.forEach(input => input.value = today);
    
    // Update last updated timestamp
    const lastUpdatedElement = document.getElementById('lastUpdated');
    if (lastUpdatedElement) {
        lastUpdatedElement.textContent = new Date().toLocaleString();
    }
});
