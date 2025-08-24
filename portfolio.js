let portfolioRefreshInterval;
let refreshCountdown = 30;

// Initialize portfolio page
function initPortfolioPage() {
    updatePortfolioSummary();
    updateHoldingsTable();
    updateCashPositions();
    updateRiskAnalytics();
    updateBenchmarks();
    startAutoRefresh();
}

// Update portfolio summary cards
function updatePortfolioSummary() {
    const totalValue = UBSApp.getPortfolioValue();
    const totalGainLoss = UBSApp.getTotalGainLoss();
    const totalCost = UBSApp.portfolio.reduce((total, holding) => {
        return total + (holding.shares * holding.avgCost);
    }, 0);
    
    const totalReturn = totalCost > 0 ? ((totalGainLoss / totalCost) * 100) : 0;
    
    // Simulate day's change (random between -2% and +2% of total value)
    const dayChange = totalValue * (Math.random() - 0.5) * 0.04;
    const dayChangePercent = totalValue > 0 ? (dayChange / totalValue) * 100 : 0;
    
    // Update elements
    updateElement('totalPortfolioValue', formatCurrency(totalValue));
    updateElement('totalGainLoss', formatCurrency(totalGainLoss));
    updateElement('totalReturn', formatPercent(totalReturn));
    updateElement('dayChange', formatCurrency(dayChange));
    updateElement('dayChangePercent', formatPercent(dayChangePercent));
    updateElement('availableCash', formatCurrency(UBSApp.cashBalances.USD));
    updateElement('lastUpdated', new Date().toLocaleString());
    
    // Update colors
    setElementClass('totalGainLoss', getChangeClass(totalGainLoss));
    setElementClass('dayChange', getChangeClass(dayChange));
}

// Update holdings table
function updateHoldingsTable() {
    const tbody = document.getElementById('holdingsBody');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    UBSApp.portfolio.forEach((holding, index) => {
        const costBasis = holding.shares * holding.avgCost;
        const currentValue = holding.shares * holding.currentPrice;
        const gainLoss = currentValue - costBasis;
        const returnPercent = costBasis > 0 ? (gainLoss / costBasis) * 100 : 0;
        
        // Simulate day's change for each stock
        const dayChange = holding.currentPrice * (Math.random() - 0.5) * 0.06; // ±3% for individual stocks
        const dayChangePercent = holding.currentPrice > 0 ? (dayChange / holding.currentPrice) * 100 : 0;
        
        const row = document.createElement('tr');
        row.className = 'fade-in';
        row.innerHTML = `
            <td><strong>${holding.symbol}</strong></td>
            <td>${holding.company}</td>
            <td>${holding.shares}</td>
            <td>$${holding.avgCost.toFixed(2)}</td>
            <td>$${holding.currentPrice.toFixed(2)}</td>
            <td>$${currentValue.toFixed(2)}</td>
            <td class="${getChangeClass(gainLoss)}">$${gainLoss.toFixed(2)}</td>
            <td class="${getChangeClass(returnPercent)}">${formatPercent(returnPercent)}</td>
            <td class="${getChangeClass(dayChange)}">
                $${dayChange.toFixed(2)} (${formatPercent(dayChangePercent)})
            </td>
            <td>
                <button class="btn-sell" onclick="sellPosition('${holding.symbol}')" style="padding: 0.25rem 0.5rem; font-size: 0.8rem;">
                    Sell
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });
    
    if (UBSApp.portfolio.length === 0) {
        const row = document.createElement('tr');
        row.innerHTML = '<td colspan="10" style="text-align: center; color: #666;">No holdings in portfolio</td>';
        tbody.appendChild(row);
    }
}

// Update cash positions
function updateCashPositions() {
    updateElement('usdBalance', formatCurrency(UBSApp.cashBalances.USD, 'USD'));
    updateElement('eurBalance', formatCurrency(UBSApp.cashBalances.EUR, 'EUR'));
    updateElement('gbpBalance', formatCurrency(UBSApp.cashBalances.GBP, 'GBP'));
    updateElement('jpyBalance', formatCurrency(UBSApp.cashBalances.JPY, 'JPY'));
}

// Update risk analytics
function updateRiskAnalytics() {
    const portfolioValue = UBSApp.getPortfolioValue();
    
    // Calculate portfolio beta (weighted average of individual stock betas)
    const stockBetas = {
        'AAPL': 1.20, 'GOOGL': 1.05, 'MSFT': 0.90, 'TSLA': 2.00, 'AMZN': 1.15,
        'NFLX': 1.35, 'META': 1.25, 'NVDA': 1.50, 'AMD': 1.75, 'INTC': 1.10
    };
    
    let portfolioBeta = 0;
    let totalWeight = 0;
    
    UBSApp.portfolio.forEach(holding => {
        const weight = (holding.shares * holding.currentPrice) / portfolioValue;
        const beta = stockBetas[holding.symbol] || 1.0;
        portfolioBeta += weight * beta;
        totalWeight += weight;
    });
    
    portfolioBeta = totalWeight > 0 ? portfolioBeta : 1.0;
    
    // Calculate Sharpe ratio (simplified)
    const riskFreeRate = 0.02; // 2% risk-free rate
    const portfolioReturn = 0.12; // Assume 12% portfolio return
    const portfolioVolatility = 0.16; // Assume 16% volatility
    const sharpeRatio = (portfolioReturn - riskFreeRate) / portfolioVolatility;
    
    // Calculate portfolio delta (simplified - average of position deltas)
    const portfolioDelta = UBSApp.portfolio.length > 0 ? 
        UBSApp.portfolio.reduce((sum, holding) => sum + 0.6, 0) / UBSApp.portfolio.length : 0;
    
    // Calculate VaR (95% confidence, 1-day)
    const valueAtRisk = portfolioValue * 0.05; // 5% of portfolio value
    
    updateElement('portfolioBeta', portfolioBeta.toFixed(2));
    updateElement('sharpeRatio', sharpeRatio.toFixed(2));
    updateElement('portfolioDelta', portfolioDelta.toFixed(2));
    updateElement('valueAtRisk', `-$${valueAtRisk.toFixed(0)}`);
}

// Update benchmark performance
function updateBenchmarks() {
    const tbody = document.getElementById('benchmarkBody');
    if (!tbody) return;
    
    const period = document.getElementById('benchmarkPeriod')?.value || '3m';
    
    // Simulated benchmark data based on selected period
    const benchmarkData = {
        '1d': {
            'Portfolio': { performance: 0.8, correlation: 1.0 },
            'S&P 500': { performance: 0.5, correlation: 0.85 },
            'NASDAQ': { performance: 1.2, correlation: 0.92 },
            'Dow Jones': { performance: 0.3, correlation: 0.78 }
        },
        '1w': {
            'Portfolio': { performance: 3.2, correlation: 1.0 },
            'S&P 500': { performance: 2.1, correlation: 0.87 },
            'NASDAQ': { performance: 3.8, correlation: 0.91 },
            'Dow Jones': { performance: 1.5, correlation: 0.76 }
        },
        '1m': {
            'Portfolio': { performance: 5.7, correlation: 1.0 },
            'S&P 500': { performance: 4.2, correlation: 0.89 },
            'NASDAQ': { performance: 6.1, correlation: 0.93 },
            'Dow Jones': { performance: 3.8, correlation: 0.74 }
        },
        '3m': {
            'Portfolio': { performance: 12.4, correlation: 1.0 },
            'S&P 500': { performance: 8.7, correlation: 0.86 },
            'NASDAQ': { performance: 11.2, correlation: 0.92 },
            'Dow Jones': { performance: 7.1, correlation: 0.79 }
        },
        '6m': {
            'Portfolio': { performance: 18.9, correlation: 1.0 },
            'S&P 500': { performance: 12.4, correlation: 0.88 },
            'NASDAQ': { performance: 15.7, correlation: 0.90 },
            'Dow Jones': { performance: 9.8, correlation: 0.81 }
        },
        '1y': {
            'Portfolio': { performance: 26.3, correlation: 1.0 },
            'S&P 500': { performance: 18.7, correlation: 0.84 },
            'NASDAQ': { performance: 22.1, correlation: 0.89 },
            'Dow Jones': { performance: 14.2, correlation: 0.77 }
        }
    };
    
    tbody.innerHTML = '';
    
    Object.entries(benchmarkData[period]).forEach(([index, data]) => {
        const row = document.createElement('tr');
        const isPortfolio = index === 'Portfolio';
        const outperformance = data.performance - benchmarkData[period]['S&P 500'].performance;
        
        row.innerHTML = `
            <td><strong>${index}</strong></td>
            <td class="${getChangeClass(data.performance)}">${formatPercent(data.performance)}</td>
            <td class="${isPortfolio ? 'neutral' : getChangeClass(outperformance)}">
                ${isPortfolio ? '-' : formatPercent(outperformance)}
            </td>
            <td>${data.correlation.toFixed(2)}</td>
        `;
        tbody.appendChild(row);
    });
}

// Sell position function
function sellPosition(symbol) {
    const holding = UBSApp.portfolio.find(h => h.symbol === symbol);
    if (!holding) return;
    
    const sellAll = confirm(`Sell all ${holding.shares} shares of ${symbol}?`);
    if (!sellAll) return;
    
    // Execute sell trade
    const trade = UBSApp.executeTrade({
        symbol: symbol,
        action: 'sell',
        quantity: holding.shares,
        price: holding.currentPrice,
        date: new Date().toISOString().split('T')[0],
        orderType: 'market'
    });
    
    showNotification(`Sold ${holding.shares} shares of ${symbol} for $${(holding.shares * holding.currentPrice).toFixed(2)}`, 'success');
    
    // Refresh displays
    updatePortfolioSummary();
    updateHoldingsTable();
    updateCashPositions();
    updateRiskAnalytics();
}

// Refresh prices function
function refreshPrices() {
    showNotification('Refreshing market prices...', 'success');
    
    // Simulate price updates
    UBSApp.portfolio.forEach(holding => {
        const priceChange = (Math.random() - 0.5) * 0.04; // ±2% change
        holding.currentPrice = holding.currentPrice * (1 + priceChange);
        holding.lastUpdated = new Date().toISOString();
    });
    
    UBSApp.saveData();
    
    // Update displays
    updatePortfolioSummary();
    updateHoldingsTable();
    updateRiskAnalytics();
}

// Start auto-refresh countdown
function startAutoRefresh() {
    const countdownElement = document.getElementById('refreshCountdown');
    
    const updateCountdown = () => {
        if (countdownElement) {
            countdownElement.textContent = refreshCountdown;
        }
        
        refreshCountdown--;
        
        if (refreshCountdown < 0) {
            refreshCountdown = 30;
            refreshPrices();
        }
    };
    
    portfolioRefreshInterval = setInterval(updateCountdown, 1000);
}

// Utility functions
function updateElement(id, value) {
    const element = document.getElementById(id);
    if (element) element.textContent = value;
}

function setElementClass(id, className) {
    const element = document.getElementById(id);
    if (element) {
        element.className = element.className.replace(/\b(positive|negative|neutral)\b/g, '') + ' ' + className;
    }
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', function() {
    if (window.location.pathname.includes('portfolio.html')) {
        initPortfolioPage();
    }
});

// Cleanup intervals when leaving page
window.addEventListener('beforeunload', function() {
    if (portfolioRefreshInterval) {
        clearInterval(portfolioRefreshInterval);
    }
});
