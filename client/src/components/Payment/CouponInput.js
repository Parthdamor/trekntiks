import React, { useState } from 'react';
import { useMutation } from 'react-query';
import { Tag, Check, X, Loader } from 'lucide-react';
import { couponsAPI } from '../../services/api';
import toast from 'react-hot-toast';

const CouponInput = ({ eventId, orderAmount, onCouponApplied, onCouponRemoved }) => {
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [showInput, setShowInput] = useState(false);

  // Validate coupon mutation
  const validateCouponMutation = useMutation(
    (data) => couponsAPI.validateCoupon(data),
    {
      onSuccess: (response) => {
        const couponData = response.data;
        setAppliedCoupon(couponData);
        onCouponApplied(couponData);
        toast.success(`Coupon applied! You saved $${couponData.discountAmount}`);
        setShowInput(false);
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Invalid coupon code');
      },
    }
  );

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    if (!couponCode.trim()) {
      toast.error('Please enter a coupon code');
      return;
    }

    validateCouponMutation.mutate({
      code: couponCode.trim(),
      eventId,
      orderAmount
    });
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode('');
    onCouponRemoved();
    toast.success('Coupon removed');
  };

  if (appliedCoupon) {
    return (
      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Check className="h-5 w-5 text-green-500" />
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-green-800">
                Coupon Applied: {appliedCoupon.coupon.code}
              </p>
              <p className="text-sm text-green-600">
                {appliedCoupon.coupon.description}
              </p>
              <p className="text-sm font-medium text-green-800">
                Discount: ${appliedCoupon.discountAmount}
              </p>
            </div>
          </div>
          <button
            onClick={handleRemoveCoupon}
            className="text-green-600 hover:text-green-800"
            title="Remove coupon"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  }

  if (!showInput) {
    return (
      <button
        onClick={() => setShowInput(true)}
        className="flex items-center text-primary-600 hover:text-primary-700 text-sm font-medium"
      >
        <Tag className="h-4 w-4 mr-2" />
        Have a coupon code?
      </button>
    );
  }

  return (
    <form onSubmit={handleApplyCoupon} className="space-y-3">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Coupon Code
        </label>
        <div className="flex space-x-2">
          <input
            type="text"
            value={couponCode}
            onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
            placeholder="Enter coupon code"
            className="input flex-1"
            disabled={validateCouponMutation.isLoading}
          />
          <button
            type="submit"
            disabled={validateCouponMutation.isLoading || !couponCode.trim()}
            className="btn btn-outline btn-sm"
          >
            {validateCouponMutation.isLoading ? (
              <Loader className="h-4 w-4 animate-spin" />
            ) : (
              'Apply'
            )}
          </button>
        </div>
      </div>
      <button
        type="button"
        onClick={() => {
          setShowInput(false);
          setCouponCode('');
        }}
        className="text-sm text-gray-500 hover:text-gray-700"
      >
        Cancel
      </button>
    </form>
  );
};

export default CouponInput;