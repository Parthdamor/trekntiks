import React from 'react';
import { QrCode, Calendar, MapPin, User, Hash, Download, Share2 } from 'lucide-react';
import { format } from 'date-fns';

const QRTicket = ({ booking, event, ticketNumber = null, onDownload, onShare }) => {
  const isIndividualTicket = ticketNumber !== null;
  
  const handleDownload = () => {
    if (onDownload) {
      onDownload(booking, ticketNumber);
    } else {
      // Default download functionality
      const link = document.createElement('a');
      link.href = booking.qrCode;
      link.download = `ticket-${booking.reference}${ticketNumber ? `-${ticketNumber}` : ''}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const handleShare = () => {
    if (onShare) {
      onShare(booking, ticketNumber);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-200 max-w-md mx-auto">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-700 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-white font-bold text-lg">Event Ticket</h3>
            <p className="text-primary-100 text-sm">
              {isIndividualTicket ? `Ticket ${ticketNumber} of ${booking.quantity}` : 'Digital Ticket'}
            </p>
          </div>
          <div className="bg-white/20 rounded-full p-2">
            <QrCode className="h-6 w-6 text-white" />
          </div>
        </div>
      </div>

      {/* Event Details */}
      <div className="px-6 py-4 border-b border-gray-100">
        <h4 className="font-bold text-gray-900 text-xl mb-3 line-clamp-2">
          {event?.title || booking.eventTitle}
        </h4>
        
        <div className="space-y-2">
          <div className="flex items-center text-gray-600">
            <Calendar className="h-4 w-4 mr-2 text-primary-500" />
            <span className="text-sm">
              {event?.eventDate 
                ? format(new Date(event.eventDate), 'MMM dd, yyyy • h:mm a')
                : 'Date TBD'
              }
            </span>
          </div>
          
          <div className="flex items-center text-gray-600">
            <MapPin className="h-4 w-4 mr-2 text-primary-500" />
            <span className="text-sm">
              {event?.venue?.name || 'Venue TBD'}
            </span>
          </div>
          
          <div className="flex items-center text-gray-600">
            <User className="h-4 w-4 mr-2 text-primary-500" />
            <span className="text-sm">
              {isIndividualTicket 
                ? `1 Ticket (${ticketNumber} of ${booking.quantity})`
                : `${booking.quantity} ${booking.quantity === 1 ? 'Ticket' : 'Tickets'}`
              }
            </span>
          </div>
          
          <div className="flex items-center text-gray-600">
            <Hash className="h-4 w-4 mr-2 text-primary-500" />
            <span className="text-sm font-mono">
              {booking.reference}{isIndividualTicket ? `-T${ticketNumber}` : ''}
            </span>
          </div>
        </div>
      </div>

      {/* QR Code Section */}
      <div className="px-6 py-6 bg-gray-50">
        <div className="text-center">
          <p className="text-sm text-gray-600 mb-4">
            Show this QR code at the venue entrance
          </p>
          
          {booking.qrCode ? (
            <div className="bg-white p-4 rounded-xl shadow-sm inline-block">
              <img 
                src={booking.qrCode} 
                alt="Ticket QR Code"
                className="w-32 h-32 mx-auto"
              />
            </div>
          ) : (
            <div className="bg-white p-4 rounded-xl shadow-sm inline-block">
              <div className="w-32 h-32 bg-gray-200 rounded-lg flex items-center justify-center">
                <QrCode className="h-8 w-8 text-gray-400" />
              </div>
            </div>
          )}
          
          <p className="text-xs text-gray-500 mt-3">
            {isIndividualTicket 
              ? `Ticket ${ticketNumber}: ${booking.reference}`
              : `Booking Reference: ${booking.reference}`
            }
          </p>
        </div>
      </div>

      {/* Actions */}
      <div className="px-6 py-4 bg-white border-t border-gray-100">
        <div className="flex gap-2">
          <button
            onClick={handleDownload}
            className="flex-1 btn btn-outline flex items-center justify-center"
          >
            <Download className="h-4 w-4 mr-2" />
            Download
          </button>
          {onShare && (
            <button
              onClick={handleShare}
              className="flex-1 btn btn-primary flex items-center justify-center"
            >
              <Share2 className="h-4 w-4 mr-2" />
              Share
            </button>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="px-6 py-3 bg-gray-50 border-t border-gray-100">
        <div className="flex justify-between items-center text-xs text-gray-500">
          <span>Status: {booking.status || 'Confirmed'}</span>
          <span>
            Amount: ${isIndividualTicket 
              ? parseFloat(booking.totalAmount / booking.quantity).toFixed(2)
              : booking.totalAmount
            }
          </span>
        </div>
      </div>
    </div>
  );
};

export default QRTicket;