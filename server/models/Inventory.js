// Inventory is tracked on Product (stock, maxStock, sold, lowStockLevel, maxPerCustomer)
// with every change logged in StockHistory. This module re-exports both for convenience.
module.exports = { Product: require('./Product'), StockHistory: require('./StockHistory') };
