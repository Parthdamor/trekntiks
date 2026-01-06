import React, { useState } from 'react';
import { useMutation } from 'react-query';
import { bookingsAPI, couponsAPI } from '../../services/api';
import LoadingSpinner from '../UI/LoadingSpinner';
import CouponInput from './CouponInput';
import Price from '../Currency/Price';
import { 
  CreditCard, 
  Lock, 
  CheckCircle, 
  AlertCircle,
  X,
  Wallet,
  Smartphone
} from 'lucide-react';
import toast from 'react-hot-toast';

const PaymentModal = ({ isOpen, onClose, event, quantity, selectedTicketType, onSuccess }) => {
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [paymentData, setPaymentData] = useState({
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    cardholderName: '',
    upiId: '',
    walletType: 'paytm'
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState(null);

  // Use ticket type price if available, otherwise use event price
  const ticketPrice = selectedTicketType?.price || event.price;
  const totalAmount = parseFloat(ticketPrice) * quantity;
  const discountAmount = appliedCoupon?.discountAmount || 0;
  const subtotalAfterDiscount = totalAmount - discountAmount;
  const processingFee = subtotalAfterDiscount * 0.02; // 2% processing fee
  const finalAmount = subtotalAfterDiscount + processingFee;

  // Create booking with payment
  const createBookingMutation = useMutation(
    (bookingData) => bookingsAPI.createBooking(bookingData),
    {
      onSuccess: (response) => {
        toast.success('🎉 Payment successful! Your tickets are confirmed.');
        onSuccess(response.data);
        onClose();
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Payment failed. Please try again.');
        setIsProcessing(false);
      },
    }
  );

  const handleInputChange = (field, value) => {
    setPaymentData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const formatCardNumber = (value) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = matches && matches[0] || '';
    const parts = [];
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }
    if (parts.length) {
      return parts.join(' ');
    } else {
      return v;
    }
  };

  const formatExpiryDate = (value) => {
    const v = value.replace(/\D/g, '');
    if (v.length >= 2) {
      return v.substring(0, 2) + '/' + v.substring(2, 4);
    }
    return v;
  };

  const simulatePaymentProcessing = () => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        // Simulate 95% success rate
        if (Math.random() > 0.05) {
          resolve({
            transactionId: `TXN${Date.now()}${Math.random().toString(36).substr(2, 9)}`.toUpperCase(),
            paymentMethod: paymentMethod,
            status: 'completed'
          });
        } else {
          reject(new Error('Payment failed. Please try again.'));
        }
      }, 2000);
    });
  };

  const handlePayment = async () => {
    setIsProcessing(true);

    try {
      // Validate payment data
      if (paymentMethod === 'card') {
        if (!paymentData.cardNumber || !paymentData.expiryDate || !paymentData.cvv || !paymentData.cardholderName) {
          toast.error('Please fill in all card details');
          setIsProcessing(false);
          return;
        }
      } else if (paymentMethod === 'upi') {
        if (!paymentData.upiId) {
          toast.error('Please enter UPI ID');
          setIsProcessing(false);
          return;
        }
      }

      // Simulate payment processing
      const paymentResult = await simulatePaymentProcessing();

      // Create booking with payment details
      const bookingData = {
        eventId: event.id,
        quantity: quantity,
        totalAmount: finalAmount,
        paymentMethod: paymentMethod,
        couponId: appliedCoupon?.coupon?.id,
        discountAmount: discountAmount,
        // Include ticket type information
        ticketTypeId: selectedTicketType?.id || null,
        ticketTypeName: selectedTicketType?.name || null,
        paymentDetails: {
          transactionId: paymentResult.transactionId,
          paymentMethod: paymentMethod,
          amount: finalAmount,
          originalAmount: totalAmount,
          discountAmount: discountAmount,
          processingFee: processingFee,
          ticketType: selectedTicketType?.name || 'Standard',
          ticketPrice: ticketPrice,
          ...(appliedCoupon && {
            couponCode: appliedCoupon.coupon.code,
            couponDiscount: discountAmount
          }),
          ...(paymentMethod === 'card' && {
            cardLast4: paymentData.cardNumber.slice(-4),
            cardholderName: paymentData.cardholderName
          }),
          ...(paymentMethod === 'upi' && {
            upiId: paymentData.upiId
          }),
          ...(paymentMethod === 'wallet' && {
            walletType: paymentData.walletType
          })
        }
      };

      createBookingMutation.mutate(bookingData);
    } catch (error) {
      toast.error(error.message);
      setIsProcessing(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-2/3 lg:w-1/2 shadow-lg rounded-md bg-white">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xl font-semibold text-gray-900">Complete Payment</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
            disabled={isProcessing}
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Order Summary */}
        <div className="bg-gray-50 rounded-lg p-4 mb-6">
          <h4 className="font-medium text-gray-900 mb-3">Order Summary</h4>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-600">
                {event.title}
                {selectedTicketType && (
                  <span className="text-sm text-primary-600 ml-2">
                    ({selectedTicketType.name})
                  </span>
                )}
              </span>
              <span className="font-medium">
                <Price amount={ticketPrice} /> × {quantity}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Subtotal</span>
              <span><Price amount={totalAmount} /></span>
            </div>
            {appliedCoupon && (
              <div className="flex justify-between text-green-600">
                <span>Discount ({appliedCoupon.coupon.code})</span>
                <span>-<Price amount={discountAmount} /></span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-gray-600">Processing Fee (2%)</span>
              <span><Price amount={processingFee} /></span>
            </div>
            <div className="border-t pt-2 flex justify-between font-semibold">
              <span>Total</span>
              <span><Price amount={finalAmount} /></span>
            </div>
          </div>
        </div>

        {/* Coupon Input */}
        <div className="mb-6">
          <CouponInput
            eventId={event.id}
            orderAmount={totalAmount}
            onCouponApplied={setAppliedCoupon}
            onCouponRemoved={() => setAppliedCoupon(null)}
          />
        </div>

        {/* Payment Method Selection */}
        <div className="mb-6">
          <h4 className="font-medium text-gray-900 mb-3">Payment Method</h4>
          <div className="grid grid-cols-3 gap-3">
            <button
              onClick={() => setPaymentMethod('card')}
              className={`p-3 border rounded-lg flex flex-col items-center ${
                paymentMethod === 'card' ? 'border-primary-500 bg-primary-50' : 'border-gray-300'
              }`}
            >
              <CreditCard className="h-6 w-6 mb-1" />
              <span className="text-sm">Card</span>
            </button>
            <button
              onClick={() => setPaymentMethod('upi')}
              className={`p-3 border rounded-lg flex flex-col items-center ${
                paymentMethod === 'upi' ? 'border-primary-500 bg-primary-50' : 'border-gray-300'
              }`}
            >
              <Smartphone className="h-6 w-6 mb-1" />
              <span className="text-sm">UPI</span>
            </button>
            <button
              onClick={() => setPaymentMethod('wallet')}
              className={`p-3 border rounded-lg flex flex-col items-center ${
                paymentMethod === 'wallet' ? 'border-primary-500 bg-primary-50' : 'border-gray-300'
              }`}
            >
              <Wallet className="h-6 w-6 mb-1" />
              <span className="text-sm">Wallet</span>
            </button>
          </div>
        </div>

        {/* Payment Forms */}
        <div className="mb-6">
          {paymentMethod === 'card' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Card Number
                </label>
                <input
                  type="text"
                  value={paymentData.cardNumber}
                  onChange={(e) => handleInputChange('cardNumber', formatCardNumber(e.target.value))}
                  placeholder="1234 5678 9012 3456"
                  maxLength="19"
                  className="input w-full"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Expiry Date
                  </label>
                  <input
                    type="text"
                    value={paymentData.expiryDate}
                    onChange={(e) => handleInputChange('expiryDate', formatExpiryDate(e.target.value))}
                    placeholder="MM/YY"
                    maxLength="5"
                    className="input w-full"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    CVV
                  </label>
                  <input
                    type="text"
                    value={paymentData.cvv}
                    onChange={(e) => handleInputChange('cvv', e.target.value.replace(/\D/g, '').slice(0, 3))}
                    placeholder="123"
                    maxLength="3"
                    className="input w-full"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Cardholder Name
                </label>
                <input
                  type="text"
                  value={paymentData.cardholderName}
                  onChange={(e) => handleInputChange('cardholderName', e.target.value)}
                  placeholder="John Doe"
                  className="input w-full"
                />
              </div>
            </div>
          )}

          {paymentMethod === 'upi' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                UPI ID
              </label>
              <input
                type="text"
                value={paymentData.upiId}
                onChange={(e) => handleInputChange('upiId', e.target.value)}
                placeholder="yourname@paytm"
                className="input w-full"
              />
            </div>
          )}

          {paymentMethod === 'wallet' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Select Wallet
              </label>
              <select
                value={paymentData.walletType}
                onChange={(e) => handleInputChange('walletType', e.target.value)}
                className="input w-full"
              >
                <option value="paytm">Paytm</option>
                <option value="phonepe">PhonePe</option>
                <option value="googlepay">Google Pay</option>
                <option value="amazonpay">Amazon Pay</option>
              </select>
            </div>
          )}
        </div>

        {/* Security Notice */}
        <div className="flex items-center text-sm text-gray-600 mb-6">
          <Lock className="h-4 w-4 mr-2" />
          <span>Your payment information is secure and encrypted</span>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end space-x-3">
          <button
            onClick={onClose}
            className="btn btn-outline"
            disabled={isProcessing}
          >
            Cancel
          </button>
          <button
            onClick={handlePayment}
            disabled={isProcessing}
            className="btn btn-primary"
          >
            {isProcessing ? (
              <>
                <LoadingSpinner size="sm" />
                <span className="ml-2">Processing...</span>
              </>
            ) : (
              <>
                <CheckCircle className="h-4 w-4 mr-2" />
                Pay <Price amount={finalAmount} />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PaymentModal;