class CurrencyService {
  constructor() {
    this.currencies = {
      // Indian Rupee as base currency
      INR: { symbol: '₹', name: 'Indian Rupee', country: 'India', rate: 1.00 },
      
      // Major Currencies (converted from INR)
      USD: { symbol: '$', name: 'US Dollar', country: 'United States', rate: 0.012 },
      EUR: { symbol: '€', name: 'Euro', country: 'European Union', rate: 0.010 },
      GBP: { symbol: '£', name: 'British Pound', country: 'United Kingdom', rate: 0.009 },
      JPY: { symbol: '¥', name: 'Japanese Yen', country: 'Japan', rate: 1.32 },
      
      // Asian Currencies
      CNY: { symbol: '¥', name: 'Chinese Yuan', country: 'China', rate: 0.077 },
      KRW: { symbol: '₩', name: 'South Korean Won', country: 'South Korea', rate: 14.16 },
      SGD: { symbol: 'S$', name: 'Singapore Dollar', country: 'Singapore', rate: 0.016 },
      HKD: { symbol: 'HK$', name: 'Hong Kong Dollar', country: 'Hong Kong', rate: 0.094 },
      THB: { symbol: '฿', name: 'Thai Baht', country: 'Thailand', rate: 0.40 },
      MYR: { symbol: 'RM', name: 'Malaysian Ringgit', country: 'Malaysia', rate: 0.050 },
      
      // Middle East & Africa
      AED: { symbol: 'د.إ', name: 'UAE Dirham', country: 'United Arab Emirates', rate: 0.044 },
      SAR: { symbol: 'ر.س', name: 'Saudi Riyal', country: 'Saudi Arabia', rate: 0.045 },
      ZAR: { symbol: 'R', name: 'South African Rand', country: 'South Africa', rate: 0.174 },
      EGP: { symbol: 'ج.م', name: 'Egyptian Pound', country: 'Egypt', rate: 0.188 },
      
      // Americas
      CAD: { symbol: 'C$', name: 'Canadian Dollar', country: 'Canada', rate: 0.015 },
      BRL: { symbol: 'R$', name: 'Brazilian Real', country: 'Brazil', rate: 0.062 },
      MXN: { symbol: '$', name: 'Mexican Peso', country: 'Mexico', rate: 0.240 },
      ARS: { symbol: '$', name: 'Argentine Peso', country: 'Argentina', rate: 1.176 },
      
      // Oceania
      AUD: { symbol: 'A$', name: 'Australian Dollar', country: 'Australia', rate: 0.016 },
      NZD: { symbol: 'NZ$', name: 'New Zealand Dollar', country: 'New Zealand', rate: 0.017 },
      
      // European
      CHF: { symbol: 'Fr', name: 'Swiss Franc', country: 'Switzerland', rate: 0.011 },
      SEK: { symbol: 'kr', name: 'Swedish Krona', country: 'Sweden', rate: 0.103 },
      NOK: { symbol: 'kr', name: 'Norwegian Krone', country: 'Norway', rate: 0.102 },
      DKK: { symbol: 'kr', name: 'Danish Krone', country: 'Denmark', rate: 0.076 },
      
      // Others
      RUB: { symbol: '₽', name: 'Russian Ruble', country: 'Russia', rate: 0.876 },
      TRY: { symbol: '₺', name: 'Turkish Lira', country: 'Turkey', rate: 0.102 },
      PLN: { symbol: 'zł', name: 'Polish Złoty', country: 'Poland', rate: 0.046 }
    };
    
    this.defaultCurrency = 'INR';
    this.currentCurrency = this.getUserCurrency();
  }

  // Get user's preferred currency from localStorage or default to INR
  getUserCurrency() {
    const saved = localStorage.getItem('eventhub_currency');
    if (saved && this.currencies[saved]) {
      return saved;
    }
    
    // Default to INR for Indian market focus
    return 'INR';
  }

  // Set user's preferred currency
  setCurrency(currencyCode) {
    if (this.currencies[currencyCode]) {
      this.currentCurrency = currencyCode;
      localStorage.setItem('eventhub_currency', currencyCode);
      // Trigger currency change event
      window.dispatchEvent(new CustomEvent('currencyChanged', { 
        detail: { currency: currencyCode } 
      }));
      return true;
    }
    return false;
  }

  // Get current currency info
  getCurrentCurrency() {
    return {
      code: this.currentCurrency,
      ...this.currencies[this.currentCurrency]
    };
  }

  // Get all available currencies
  getAllCurrencies() {
    return Object.entries(this.currencies).map(([code, info]) => ({
      code,
      ...info
    }));
  }

  // Convert amount from INR to current currency
  convertFromINR(amount) {
    const rate = this.currencies[this.currentCurrency]?.rate || 1;
    return amount * rate;
  }

  // Convert amount from current currency to INR
  convertToINR(amount) {
    const rate = this.currencies[this.currentCurrency]?.rate || 1;
    return amount / rate;
  }

  // Convert between any two currencies
  convert(amount, fromCurrency, toCurrency) {
    if (fromCurrency === toCurrency) return amount;
    
    const fromRate = this.currencies[fromCurrency]?.rate || 1;
    const toRate = this.currencies[toCurrency]?.rate || 1;
    
    // Convert to INR first, then to target currency
    const inrAmount = amount / fromRate;
    return inrAmount * toRate;
  }

  // Format amount with currency symbol and proper formatting
  formatAmount(amount, currencyCode = null) {
    const currency = currencyCode || this.currentCurrency;
    const currencyInfo = this.currencies[currency];
    
    if (!currencyInfo) return `₹${amount.toFixed(2)}`;
    
    const formattedAmount = this.formatNumber(amount, currency);
    
    // Handle different symbol positions
    if (currency === 'EUR') {
      return `${formattedAmount} ${currencyInfo.symbol}`;
    } else if (['AED', 'SAR'].includes(currency)) {
      return `${currencyInfo.symbol} ${formattedAmount}`;
    } else {
      return `${currencyInfo.symbol}${formattedAmount}`;
    }
  }

  // Format number based on currency locale
  formatNumber(amount, currencyCode = null) {
    const currency = currencyCode || this.currentCurrency;
    
    // Different formatting for different currencies
    const formatters = {
      'INR': (amt) => amt.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
      'JPY': (amt) => Math.round(amt).toLocaleString('ja-JP'),
      'KRW': (amt) => Math.round(amt).toLocaleString('ko-KR'),
      'EUR': (amt) => amt.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
      'GBP': (amt) => amt.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
      'default': (amt) => amt.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    };
    
    const formatter = formatters[currency] || formatters.default;
    return formatter(amount);
  }

  // Get currency by country
  getCurrencyByCountry(countryName) {
    const currency = Object.entries(this.currencies).find(([code, info]) => 
      info.country.toLowerCase().includes(countryName.toLowerCase())
    );
    return currency ? currency[0] : this.defaultCurrency;
  }

  // Update exchange rates (in real app, this would fetch from API)
  async updateExchangeRates() {
    try {
      // In a real application, you would fetch from a currency API like:
      // - https://api.exchangerate-api.com/v4/latest/USD
      // - https://openexchangerates.org/api/latest.json
      // - https://api.fixer.io/latest
      
      console.log('Currency rates updated (mock)');
      return true;
    } catch (error) {
      console.error('Failed to update currency rates:', error);
      return false;
    }
  }

  // Get popular currencies for quick selection
  getPopularCurrencies() {
    return ['USD', 'EUR', 'GBP', 'INR', 'JPY', 'CNY', 'CAD', 'AUD'];
  }

  // Get regional currencies
  getRegionalCurrencies(region) {
    const regions = {
      'asia': ['INR', 'CNY', 'JPY', 'KRW', 'SGD', 'HKD', 'THB', 'MYR'],
      'europe': ['EUR', 'GBP', 'CHF', 'SEK', 'NOK', 'DKK', 'PLN', 'TRY'],
      'americas': ['USD', 'CAD', 'BRL', 'MXN', 'ARS'],
      'middle_east': ['AED', 'SAR', 'EGP'],
      'africa': ['ZAR', 'EGP'],
      'oceania': ['AUD', 'NZD']
    };
    
    return regions[region] || [];
  }
}

export default new CurrencyService();