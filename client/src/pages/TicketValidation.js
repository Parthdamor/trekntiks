import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import TicketValidator from '../components/Tickets/TicketValidator';
import api from '../services/api';

const TicketValidation = () => {
  const { bookingReference } = useParams();
  const [autoValidationResult, setAutoValidationResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (bookingReference) {
      handleAutoValidation(bookingReference);
    }
  }, [bookingReference]);

  const handleAutoValidation = async (reference) => {
    setIsLoading(true);
    try {
      // First validate the ticket
      const response = await api.post('/bookings/validate-ticket', {
        bookingReference: reference
      });

      if (response.data.success) {
        // Record the scan automatically
        await api.post('/bookings/scan-ticket', {
          bookingReference: reference,
          scannedBy: 'External Scanner',
          location: 'QR Code Link'
        });

        setAutoValidationResult({
          success: true,
          booking: response.data.booking,
          message: 'Ticket validated and scan recorded successfully!'
        });
      } else {
        setAutoValidationResult({
          success: false,
          message: response.data.message || 'Invalid ticket'
        });
      }
    } catch (error) {
      console.error('Auto validation error:', error);
      setAutoValidationResult({
        success: false,
        message: 'Failed to validate ticket. Please try again.'
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Ticket Validation
          </h1>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Validate event tickets by scanning QR codes or entering booking references. 
            This tool is designed for venue staff and event organizers.
          </p>
        </div>

        {/* Auto Validation Result */}
        {bookingReference && (
          <div className="max-w-2xl mx-auto mb-8">
            {isLoading ? (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <p className="text-blue-800">Validating ticket...</p>
              </div>
            ) : autoValidationResult ? (
              <div className={`border rounded-lg p-6 ${
                autoValidationResult.success 
                  ? 'bg-green-50 border-green-200' 
                  : 'bg-red-50 border-red-200'
              }`}>
                <div className="text-center">
                  <div className={`mx-auto w-12 h-12 rounded-full flex items-center justify-center mb-4 ${
                    autoValidationResult.success 
                      ? 'bg-green-100 text-green-600' 
                      : 'bg-red-100 text-red-600'
                  }`}>
                    {autoValidationResult.success ? '✓' : '✗'}
                  </div>
                  <h3 className={`text-lg font-semibold mb-2 ${
                    autoValidationResult.success ? 'text-green-800' : 'text-red-800'
                  }`}>
                    {autoValidationResult.success ? 'Ticket Valid!' : 'Invalid Ticket'}
                  </h3>
                  <p className={`mb-4 ${
                    autoValidationResult.success ? 'text-green-700' : 'text-red-700'
                  }`}>
                    {autoValidationResult.message}
                  </p>
                  
                  {autoValidationResult.success && autoValidationResult.booking && (
                    <div className="bg-white rounded-lg p-4 text-left">
                      <h4 className="font-semibold text-gray-900 mb-2">Booking Details:</h4>
                      <div className="space-y-1 text-sm text-gray-600">
                        <p><span className="font-medium">Event:</span> {autoValidationResult.booking.event_title}</p>
                        <p><span className="font-medium">Reference:</span> {autoValidationResult.booking.booking_reference}</p>
                        <p><span className="font-medium">Quantity:</span> {autoValidationResult.booking.quantity} ticket(s)</p>
                        <p><span className="font-medium">Date:</span> {new Date(autoValidationResult.booking.event_date).toLocaleDateString()}</p>
                        {autoValidationResult.booking.scanInfo && (
                          <div className="mt-3 pt-3 border-t border-gray-200">
                            <p className="font-medium text-gray-900">Scan History:</p>
                            <p>Scans: {autoValidationResult.booking.scanInfo.scan_count}</p>
                            <p>First Scan: {new Date(autoValidationResult.booking.scanInfo.first_scan_at).toLocaleString()}</p>
                            <p>Last Scan: {new Date(autoValidationResult.booking.scanInfo.last_scan_at).toLocaleString()}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : null}
          </div>
        )}

        <div className="flex justify-center">
          <TicketValidator />
        </div>

        <div className="mt-12 max-w-4xl mx-auto">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              How to Use Ticket Validation
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="bg-primary-100 rounded-full p-3 w-12 h-12 mx-auto mb-3">
                  <span className="text-primary-600 font-bold">1</span>
                </div>
                <h3 className="font-medium text-gray-900 mb-2">Scan or Enter</h3>
                <p className="text-sm text-gray-600">
                  Scan the QR code on the ticket or manually enter the booking reference
                </p>
              </div>
              
              <div className="text-center">
                <div className="bg-primary-100 rounded-full p-3 w-12 h-12 mx-auto mb-3">
                  <span className="text-primary-600 font-bold">2</span>
                </div>
                <h3 className="font-medium text-gray-900 mb-2">Validate</h3>
                <p className="text-sm text-gray-600">
                  The system will check the ticket validity and show booking details
                </p>
              </div>
              
              <div className="text-center">
                <div className="bg-primary-100 rounded-full p-3 w-12 h-12 mx-auto mb-3">
                  <span className="text-primary-600 font-bold">3</span>
                </div>
                <h3 className="font-medium text-gray-900 mb-2">Admit</h3>
                <p className="text-sm text-gray-600">
                  Allow entry for valid tickets and verify ID if required
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TicketValidation;