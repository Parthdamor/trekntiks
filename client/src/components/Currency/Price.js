import React from 'react';
import { useCurrency } from '../../contexts/CurrencyContext';

const Price = ({ 
  amount, 
  originalCurrency = 'INR', 
  className = '', 
  showOriginal = false,
  size = 'base'
}) => {
  const { formatPrice, currentCurrency } = useCurrency();

  if (!amount && amount !== 0) return null;

  // Since we're focusing on Indian market, always treat prices as INR
  // No conversion needed - just format the amount directly
  const displayPrice = formatPrice(amount, 'INR');

  const sizeClasses = {
    'xs': 'text-xs',
    'sm': 'text-sm',
    'base': 'text-base',
    'lg': 'text-lg',
    'xl': 'text-xl',
    '2xl': 'text-2xl',
    '3xl': 'text-3xl'
  };

  return (
    <span className={`${sizeClasses[size]} ${className}`}>
      <span className="font-semibold">{displayPrice}</span>
    </span>
  );
};

export default Price;