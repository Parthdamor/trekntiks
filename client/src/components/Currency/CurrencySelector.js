import React, { useState, useEffect } from 'react';
import { Globe, Check, Search } from 'lucide-react';
import currencyService from '../../services/currencyService';

const CurrencySelector = ({ onCurrencyChange, className = '' }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [currentCurrency, setCurrentCurrency] = useState(currencyService.getCurrentCurrency());
  const [searchTerm, setSearchTerm] = useState('');
  const [currencies] = useState(currencyService.getAllCurrencies());

  useEffect(() => {
    const handleCurrencyChange = (event) => {
      const newCurrency = currencyService.getCurrentCurrency();
      setCurrentCurrency(newCurrency);
      if (onCurrencyChange) {
        onCurrencyChange(newCurrency);
      }
    };

    window.addEventListener('currencyChanged', handleCurrencyChange);
    return () => window.removeEventListener('currencyChanged', handleCurrencyChange);
  }, [onCurrencyChange]);

  const handleCurrencySelect = (currencyCode) => {
    currencyService.setCurrency(currencyCode);
    setIsOpen(false);
    setSearchTerm('');
  };

  const filteredCurrencies = currencies.filter(currency =>
    currency.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    currency.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
    currency.country.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const popularCurrencies = currencyService.getPopularCurrencies();
  const regionalGroups = {
    'Popular': popularCurrencies,
    'Asia': currencyService.getRegionalCurrencies('asia'),
    'Europe': currencyService.getRegionalCurrencies('europe'),
    'Americas': currencyService.getRegionalCurrencies('americas'),
    'Middle East & Africa': [...currencyService.getRegionalCurrencies('middle_east'), ...currencyService.getRegionalCurrencies('africa')],
    'Oceania': currencyService.getRegionalCurrencies('oceania')
  };

  return (
    <div className={`relative ${className}`}>
      {/* Currency Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-2 px-3 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
      >
        <Globe className="h-4 w-4 text-gray-500" />
        <span className="font-medium text-gray-700">
          {currentCurrency.symbol} {currentCurrency.code}
        </span>
        <svg
          className={`h-4 w-4 text-gray-500 transition-transform ${isOpen ? 'rotate-180' : ''}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Dropdown */}
      {isOpen && (
        <div className="absolute top-full left-0 mt-1 w-80 bg-white border border-gray-200 rounded-lg shadow-lg z-50 max-h-96 overflow-hidden">
          {/* Search */}
          <div className="p-3 border-b border-gray-200">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search currencies..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Currency List */}
          <div className="max-h-80 overflow-y-auto">
            {searchTerm ? (
              // Filtered results
              <div className="p-2">
                {filteredCurrencies.length > 0 ? (
                  filteredCurrencies.map((currency) => (
                    <CurrencyItem
                      key={currency.code}
                      currency={currency}
                      isSelected={currency.code === currentCurrency.code}
                      onClick={() => handleCurrencySelect(currency.code)}
                    />
                  ))
                ) : (
                  <div className="p-4 text-center text-gray-500">
                    No currencies found matching "{searchTerm}"
                  </div>
                )}
              </div>
            ) : (
              // Grouped by regions
              Object.entries(regionalGroups).map(([groupName, currencyCodes]) => (
                <div key={groupName} className="border-b border-gray-100 last:border-b-0">
                  <div className="px-3 py-2 bg-gray-50 text-xs font-semibold text-gray-600 uppercase tracking-wide">
                    {groupName}
                  </div>
                  <div className="p-2">
                    {currencyCodes.map((code) => {
                      const currency = currencies.find(c => c.code === code);
                      return currency ? (
                        <CurrencyItem
                          key={currency.code}
                          currency={currency}
                          isSelected={currency.code === currentCurrency.code}
                          onClick={() => handleCurrencySelect(currency.code)}
                        />
                      ) : null;
                    })}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          <div className="p-3 border-t border-gray-200 bg-gray-50">
            <p className="text-xs text-gray-500 text-center">
              Exchange rates are updated regularly. Prices may vary slightly.
            </p>
          </div>
        </div>
      )}

      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setIsOpen(false)}
        />
      )}
    </div>
  );
};

const CurrencyItem = ({ currency, isSelected, onClick }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center justify-between p-2 rounded-md hover:bg-gray-100 transition-colors ${
      isSelected ? 'bg-primary-50 text-primary-700' : 'text-gray-700'
    }`}
  >
    <div className="flex items-center space-x-3">
      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
        isSelected ? 'bg-primary-100 text-primary-700' : 'bg-gray-100 text-gray-600'
      }`}>
        {currency.symbol}
      </div>
      <div className="text-left">
        <div className="font-medium">{currency.code}</div>
        <div className="text-xs text-gray-500">{currency.name}</div>
      </div>
    </div>
    <div className="text-right">
      <div className="text-xs text-gray-500">{currency.country}</div>
      {isSelected && <Check className="h-4 w-4 text-primary-600 mt-1" />}
    </div>
  </button>
);

export default CurrencySelector;