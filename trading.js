// Stock market data
const stockData = {
    'AAPL': { price: 184.25, change: 2.15, company: 'Apple Inc.', volume: '2.1M' },
    'GOOGL': { price: 1052.30, change: -8.45, company: 'Alphabet Inc.', volume: '1.8M' },
    'MSFT': { price: 305.12, change: 1.87, company: 'Microsoft Corp.', volume: '3.2M' },
    'TSLA': { price: 260.18, change: -12.33, company: 'Tesla Inc.', volume: '4.7M' },
    'AMZN': { price: 537.75, change: 5.22, company: 'Amazon.com Inc.', volume: '2.9M' },
    'NFLX': { price: 421.88, change: -3.67, company: 'Netflix Inc.', volume: '1.5M' },
    'META': { price: 298.44, change: 4.51, company: 'Meta Platforms Inc.', volume: '2.3M' },
    'NVDA': { price: 892.11, change: 15.67, company: 'NVIDIA Corp.', volume: '5.1M' },
    'AMD': { price: 102.33, change: -1.44, company: 'Advanced Micro Devices', volume: '3.8M' },
    'INTC': { price: 29.87, change: 0.33, company: 'Intel Corp.', volume: '4.2M' }
};

let selectedStock = null;
let priceUpdateInterval;

// Initialize trading page
function initTradingPage() {
    populateMarketTicker();
    populateStockGrid();
    populateStockSelect();
    populateRecentTrades();
    setupTradeForm();
    startPriceUpdates();
}

// Populate market ticker
function populateMarketTicker() {
    const ticker = document.getElementById('marketTicker');
    if (!ticker) return;
    
    ticker.innerHTML = '';
    
    // Major indices (simulated data)
    const indices = [
        { symbol: 'SPY', name: 'S&P 500', price: 4127.83, change: 1.25 },
        { symbol: 'QQQ', name: 'NASDAQ', price: 350.42, change: 2.18 },
        { symbol: 'DIA', name: 'Dow Jones', price: 33875.40, change: 0.87 },
        { symbol: 'VIX', name: 'Volatility', price: 18.44, change: -0.92 }
    ];
    
    indices.forEach(index => {
        const item = document.createElement('div');
        item.className = 'ticker-item';
        item.innerHTML = `
            <div class="ticker-symbol">${index.symbol}</div>
            <div class="ticker-price">$${index.price.toLocaleString()}</div>
            <div class="ticker-change ${getChangeClass(index.change)}">${formatPercent(index.change)}</div>
        `;
        ticker.appendChild(item);
    });
}

// Populate stock grid
function populateStockGrid() {
    const grid = document.getElementById('stockGrid');
    if (!grid) return;
    
    grid.innerHTML = '';
    
    Object.entries(stockData).forEach(([symbol, data]) => {
        const card = document.createElement('div');
        card.className = 'stock-card fade-in';
        card.innerHTML = `
            <div class="stock-header">
                <div>
                    <div class="stock-symbol">${symbol}</div>
                    <div class="stock-info">${data.company}</div>
                </div>
                <div class="stock-price">$${data.price.toFixed(2)}</div>
            </div>
            <div class="stock-change ${getChangeClass(data.change)}">
                ${data.change >= 0 ? '+' : ''}$${data.change.toFixed(2)} (${formatPercent((data.change / data.price) * 100)})
            </div>
            <div class="stock-info">Volume: ${data.volume}</div>
            <div class="stock-actions">
                <button class="btn-buy" onclick="quickTrade('${symbol}', 'buy')">Quick Buy</button>
                <button class="btn-sell" onclick="quickTrade('${symbol}', 'sell')">Quick Sell</button>
            </div>
        `;
        grid.appendChild(card);
    });
}

// Populate stock select dropdown
function populateStockSelect() {
    const select = document.getElementById('stockSymbol');
    if (!select) return;
    
    // Clear existing options (except the first one)
    while (select.children.length > 1) {
        select.removeChild(select.lastChild);
    }
    
    Object.entries(stockData).forEach(([symbol, data]) => {
        const option = document.createElement('option');
        option.value = symbol;
        option.textContent = `${symbol} - ${data.company}`;
        select.appendChild(option);
    });
}

// Quick trade function
function quickTrade(symbol, action) {
    const form = document.getElementById('quickTradeForm');
    if (!form) return;
    
    // Pre-fill form
    document.getElementById('stockSymbol').value = symbol;
    document.getElementById('tradeAction').value = action;
    document.getElementById('tradeQuantity').value = action === 'buy' ? '10' : '';
    document.getElementById('tradePrice').value = stockData[symbol].price.toFixed(2);
    
    // Scroll to form
    document.querySelector('.quick-trade').scrollIntoView({ behavior: 'smooth' });
    
    // Update trade summary
    updateTradeSummary();
}

// Setup trade form
function setupTradeForm() {
    const form = document.getElementById('quickTradeForm');
    if (!form) return;
    
    // Add event listeners for real-time updates
    ['tradeQuantity', 'tradePrice'].forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            element.addEventListener('input', updateTradeSummary);
        }
    });
    
    // Stock symbol change handler
    const symbolSelect = document.getElementById('stockSymbol');
    if (symbolSelect) {
        symbolSelect.addEventListener('change', function() {
            const symbol = this.value;
            if (symbol && stockData[symbol]) {
                document.getElementById('tradePrice').value = stockData[symbol].price.toFixed(2);
                updateTradeSummary();
            }
        });
    }
    
    // Form submission handler
    form.addEventListener('submit', handleTradeSubmission);
}

// Update trade summary
function updateTradeSummary() {
    const quantity = parseInt(document.getElementById('tradeQuantity').value) || 0;
    const price = parseFloat(document.getElementById('tradePrice').value) || 0;
    const commission = 9.95;
    
    const totalValue = quantity * price;
    const netAmount = totalValue + commission;
    
    document.getElementById('totalValue').textContent = totalValue.toFixed(2);
    document.getElementById('commission').textContent = commission.toFixed(2);
    document.getElementById('netAmount').textContent = netAmount.toFixed(2);
}

// Handle trade submission
function handleTradeSubmission(event) {
    event.preventDefault();
    
    const formData = {
        symbol: document.getElementById('stockSymbol').value,
        action: document.getElementById('tradeAction').value,
        quantity: parseInt(document.getElementById('tradeQuantity').value),
        price: parseFloat(document.getElementById('tradePrice').value),
        date: document.getElementById('tradeDate').value,
        orderType: document.getElementById('orderType').value
    };
    
    // Validation
    if (!formData.symbol || !formData.quantity || !formData.price) {
        showNotification('Please fill in all required fields', 'error');
        return;
    }
    
    if (formData.action === 'sell') {
        // Check if user has enough shares to sell
        const holding = UBSApp.portfolio.find(h => h.symbol === formData.symbol);
        if (!holding || holding.shares < formData.quantity) {
            showNotification('Insufficient shares to sell', 'error');
            return;
        }
    } else {
        // Check if user has enough cash to buy
        const totalCost = formData.quantity * formData.price + 9.95;
        if (UBSApp.cashBalances.USD < totalCost) {
            showNotification('Insufficient funds for purchase', 'error');
            return;
        }
    }
    
    // Execute trade
    const trade = UBSApp.executeTrade(formData);
    
    // Show confirmation
    const totalValue = formData.quantity * formData.price;
    showNotification(
        `${formData.action.toUpperCase()} order executed: ${formData.quantity} shares of ${formData.symbol} at $${formData.price.toFixed(2)} (Total: $${totalValue.toFixed(2)})`,
        'success'
    );
    
    // Reset form
    document.getElementById('quickTradeForm').reset();
    document.getElementById('tradeDate').value = new Date().toISOString().split('T')[0];
    updateTradeSummary();
    
    // Refresh recent trades
    populateRecentTrades();
}

// Populate recent trades table
function populateRecentTrades() {
    const tbody = document.getElementById('recentTradesBody');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    // Show last 10 trades
    const recentTrades = UBSApp.trades.slice(0, 10);
    
    recentTrades.forEach(trade => {
        const row = document.createElement('tr');
        const tradeTime = new Date(trade.timestamp).toLocaleTimeString();
        const totalValue = trade.quantity * trade.price;
        
        row.innerHTML = `
            <td>${tradeTime}</td>
            <td>${trade.symbol}</td>
            <td class="${trade.action === 'buy' ? 'positive' : 'negative'}">${trade.action.toUpperCase()}</td>
            <td>${trade.quantity}</td>
            <td>$${trade.price.toFixed(2)}</td>
            <td>$${totalValue.toFixed(2)}</td>
            <td><span class="status-badge">${trade.status}</span></td>
        `;
        tbody.appendChild(row);
    });
    
    if (recentTrades.length === 0) {
        const row = document.createElement('tr');
        row.innerHTML = '<td colspan="7" style="text-align: center; color: #666;">No recent trades</td>';
        tbody.appendChild(row);
    }
}

// Start price updates simulation
function startPriceUpdates() {
    priceUpdateInterval = setInterval(() => {
        // Update stock prices with random changes
        Object.keys(stockData).forEach(symbol => {
            const data = stockData[symbol];
            const changePercent = (Math.random() - 0.5) * 0.02; // ±1% change
            const newPrice = data.price * (1 + changePercent);
            const priceChange = newPrice - data.price;
            
            stockData[symbol].price = newPrice;
            stockData[symbol].change = priceChange;
        });
        
        // Update portfolio current prices
        UBSApp.portfolio.forEach(holding => {
            if (stockData[holding.symbol]) {
                holding.currentPrice = stockData[holding.symbol].price;
                holding.lastUpdated = new Date().toISOString();
            }
        });
        
        // Save updated data
        UBSApp.saveData();
        
        // Refresh displays
        populateMarketTicker();
        populateStockGrid();
        
        // Update current price in trade form if stock is selected
        const selectedSymbol = document.getElementById('stockSymbol').value;
        if (selectedSymbol && stockData[selectedSymbol]) {
            document.getElementById('tradePrice').value = stockData[selectedSymbol].price.toFixed(2);
            updateTradeSummary();
        }
        
    }, 15000); // Update every 15 seconds
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', function() {
    if (window.location.pathname.includes('index.html') || window.location.pathname === '/') {
        initTradingPage();
    }
});

// Add status badge styles
const statusStyles = document.createElement('style');
statusStyles.textContent = `
    .status-badge {
        background: #27ae60;
        color: white;
        padding: 0.25rem 0.5rem;
        border-radius: 12px;
        font-size: 0.75rem;
        text-transform: uppercase;
        font-weight: bold;
    }
`;
document.head.appendChild(statusStyles);

document.addEventListener('DOMContentLoaded', function() {
    if (window.location.pathname.includes('index.html') || 
        window.location.pathname.endsWith('/') ||
        window.location.pathname.includes('Portfolio-Reporting') && !window.location.pathname.includes('portfolio.html')) {
        initTradingPage();
    }
});

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTradingPage);
} else {
    initTradingPage();
}
