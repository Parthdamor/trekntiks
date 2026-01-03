import React, { createContext, useContext, useState, useEffect } from 'react';
import currencyService from '../services/currencyService';

const CurrencyContext = createContext();

export const useCurrency = () => {
  const context = useContext(CurrencyContext);
  if (!context) {
    throw new Error('useCurrency must be used within a CurrencyProvider');
  }
  return context;
};

export const CurrencyProvider = ({ children }) => {
  const [currentCurrency, setCurrentCurrency] = useState(currencyService.getCurrentCurrency());
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const handleCurrencyChange = (event) => {
      setCurrentCurrency(currencyService.getCurrentCurrency());
    };

    window.addEventListener('currencyChanged', handleCurrencyChange);
    return () => window.removeEventListener('currencyChanged', handleCurrencyChange);
  }, []);

  const changeCurrency = async (currencyCode) => {
    setIsLoading(true);
    try {
      const success = currencyService.setCurrency(currencyCode);
      if (success) {
        setCurrentCurrency(currencyService.getCurrentCurrency());
      }
      return success;
    } finally {
      setIsLoading(false);
    }
  };

  const formatPrice = (amount, currencyCode = null) => {
    return currencyService.formatAmount(amount, currencyCode);
  };

  const convertPrice = (amount, fromCurrency = 'INR', toCurrency = null) => {
    const targetCurrency = toCurrency || currentCurrency.code;
    return currencyService.convert(amount, fromCurrency, targetCurrency);
  };

  const formatAndConvertPrice = (amount, fromCurrency = 'INR') => {
    const convertedAmount = convertPrice(amount, fromCurrency);
    return formatPrice(convertedAmount);
  };

  const getAllCurrencies = () => {
    return currencyService.getAllCurrencies();
  };

  const getPopularCurrencies = () => {
    return currencyService.getPopularCurrencies();
  };

  const updateExchangeRates = async () => {
    setIsLoading(true);
    try {
      return await currencyService.updateExchangeRates();
    } finally {
      setIsLoading(false);
    }
  };

  const value = {
    currentCurrency,
    isLoading,
    changeCurrency,
    formatPrice,
    convertPrice,
    formatAndConvertPrice,
    getAllCurrencies,
    getPopularCurrencies,
    updateExchangeRates
  };

  return (
    <CurrencyContext.Provider value={value}>
      {children}
    </CurrencyContext.Provider>
  );
};

export default CurrencyContext;