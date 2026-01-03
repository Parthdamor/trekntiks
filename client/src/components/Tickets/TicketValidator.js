import React, { useState } from 'react';
import { useQuery } from 'react-query';
import { QrCode, CheckCircle, XCircle, Search, Camera } from 'lucide-react';
import { bookingsAPI } from '../../services/api';
import LoadingSpinner from '../UI/LoadingSpinner';

const TicketValidator = () => {
  const [bookingReference, setBookingReference] = useState('');
  const [validationResult, setValidationResult] = useState(null);
  const [isValidating, setIsValidating] = useState(false);

  const validateTicket = async (reference) => {
    setIsValidating(true);
    try {
      const response = await bookingsAPI.validateTicket(reference);
      setValidationResult(response.data);
    } catch (error) {
      setValidationResult({
        valid: false,
        message: error.response?.data?.message || 'Invalid ticket'
      });
    } finally {
      setIsValidating(false);
    }
  };

  const handleValidate = (e) => {
    e.preventDefault();
    if (bookingReference.trim()) {
      validateTicket(bookingReference.trim());
    }
  };

  const handleScanQR = () => {
    // This would integrate with a QR scanner library
    alert('QR Scanner integration would go here. For now, please enter the booking reference manually.');
  };

  const handleMarkScanned = async () => {
    if (!bookingReference.trim()) return;
    
    setIsValidating(true);
    try {
      const response = await bookingsAPI.markTicketScanned(bookingReference.trim());
      
      // Update validation result with scan info
      setValidationResult(prev => ({
        ...prev,
        scanInfo: response.data.scanInfo,
        message: response.data.message
      }));
      
      // Show success message
      alert(response.data.message);
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to mark ticket as scanned');
    } finally {
      setIsValidating(false);
    }
  };

  return (
    <div className="max-w-md mx-auto bg-white rounded-2xl shadow-xl p-6">
      <div className="text-center mb-6">
        <div className="bg-primary-100 rounded-full p-3 w-16 h-16 mx-auto mb-4">
          <QrCode className="h-10 w-10 text-primary-600" />
        </div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">Ticket Validator</h2>
        <p className="text-gray-600 text-sm">Scan QR code or enter booking reference</p>
      </div>

      <form onSubmit={handleValidate} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Booking Reference
          </label>
          <div className="relative">
            <input
              type="text"
              value={bookingReference}
              onChange={(e) => setBookingReference(e.target.value.toUpperCase())}
              placeholder="EVT-XXXXXXXX-XXXXXX"
              className="input w-full pl-10"
              required
            />
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          </div>
        </div>

        <div className="flex space-x-3">
          <button
            type="submit"
            disabled={isValidating || !bookingReference.trim()}
            className="flex-1 btn btn-primary"
          >
            {isValidating ? <LoadingSpinner size="sm" /> : 'Validate Ticket'}
          </button>
          
          <button
            type="button"
            onClick={handleScanQR}
            className="btn btn-outline px-3"
          >
            <Camera className="h-4 w-4" />
          </button>
        </div>

        {/* Mark as Scanned Button */}
        {validationResult && validationResult.valid && (
          <button
            type="button"
            onClick={handleMarkScanned}
            disabled={isValidating}
            className="w-full btn btn-success mt-3"
          >
            {isValidating ? <LoadingSpinner size="sm" /> : '✓ Mark as Scanned (Allow Entry)'}
          </button>
        )}
      </form>

      {/* Validation Result */}
      {validationResult && (
        <div className={`mt-6 p-4 rounded-lg border ${
          validationResult.valid 
            ? 'bg-green-50 border-green-200' 
            : 'bg-red-50 border-red-200'
        }`}>
          <div className="flex items-center mb-3">
            {validationResult.valid ? (
              <CheckCircle className="h-5 w-5 text-green-600 mr-2" />
            ) : (
              <XCircle className="h-5 w-5 text-red-600 mr-2" />
            )}
            <span className={`font-medium ${
              validationResult.valid ? 'text-green-800' : 'text-red-800'
            }`}>
              {validationResult.valid ? 'Valid Ticket' : 'Invalid Ticket'}
            </span>
          </div>

          {validationResult.valid && validationResult.booking && (
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Event:</span>
                <span className="font-medium">{validationResult.booking.eventTitle}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Quantity:</span>
                <span className="font-medium">{validationResult.booking.quantity} tickets</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Status:</span>
                <span className={`font-medium ${
                  validationResult.booking.status === 'confirmed' 
                    ? 'text-green-600' 
                    : 'text-yellow-600'
                }`}>
                  {validationResult.booking.status}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Reference:</span>
                <span className="font-mono text-xs">{validationResult.booking.reference}</span>
              </div>
              
              {/* Scan Information */}
              {validationResult.scanInfo && (
                <div className="mt-3 pt-3 border-t border-green-200">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-gray-700 font-medium">Scan History:</span>
                    {validationResult.scanInfo.hasBeenScanned ? (
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                        ⚠️ Previously Scanned
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        ✓ First Scan
                      </span>
                    )}
                  </div>
                  {validationResult.scanInfo.hasBeenScanned && (
                    <div className="text-xs text-gray-600 space-y-1">
                      <div>Total Scans: <span className="font-medium">{validationResult.scanInfo.scanCount}</span></div>
                      {validationResult.scanInfo.scanHistory && validationResult.scanInfo.scanHistory.length > 0 && (
                        <>
                          <div>First Scan: <span className="font-medium">
                            {new Date(validationResult.scanInfo.scanHistory[0].firstScan).toLocaleString()}
                          </span></div>
                          <div>Last Scan: <span className="font-medium">
                            {new Date(validationResult.scanInfo.scanHistory[0].lastScan).toLocaleString()}
                          </span></div>
                        </>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {!validationResult.valid && (
            <p className="text-red-700 text-sm">
              {validationResult.message}
            </p>
          )}
        </div>
      )}

      <div className="mt-6 text-center">
        <p className="text-xs text-gray-500">
          Ensure the ticket holder has a valid ID matching the booking details
        </p>
      </div>
    </div>
  );
};

export default TicketValidator;