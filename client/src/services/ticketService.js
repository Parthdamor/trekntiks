import jsPDF from 'jspdf';
import QRCode from 'qrcode';
import currencyService from './currencyService';

class TicketService {
  async generateProfessionalTicketPDF(booking, ticketNumber = null) {
    try {
      const pdf = new jsPDF();
      const isIndividualTicket = ticketNumber !== null;
      const ticketsToGenerate = isIndividualTicket ? 1 : booking.quantity;
      
      for (let i = 0; i < ticketsToGenerate; i++) {
        const currentTicketNumber = isIndividualTicket ? ticketNumber : i + 1;
        
        if (i > 0) {
          pdf.addPage();
        }
        
        await this.generateSingleTicketPage(pdf, booking, currentTicketNumber);
      }
      
      return pdf;
    } catch (error) {
      console.error('Error generating professional PDF:', error);
      throw new Error('Failed to generate ticket PDF');
    }
  }

  async generateSingleTicketPage(pdf, booking, ticketNumber) {
    // Generate unique QR Code for this specific ticket
    const qrCodeData = JSON.stringify({
      bookingId: booking.id,
      reference: booking.bookingReference,
      eventId: booking.event.id,
      userId: booking.userId,
      ticketNumber: ticketNumber,
      totalTickets: booking.quantity,
      timestamp: Date.now()
    });
    
    const qrCodeDataURL = await QRCode.toDataURL(qrCodeData, {
      width: 120,
      margin: 1,
      color: {
        dark: '#1f2937',
        light: '#ffffff'
      }
    });

    // Colors
    const primaryColor = [59, 130, 246]; // Blue
    const secondaryColor = [99, 102, 241]; // Indigo
    const darkGray = [31, 41, 55];
    const lightGray = [156, 163, 175];

    // Background gradient effect
    pdf.setFillColor(248, 250, 252);
    pdf.rect(0, 0, 210, 297, 'F');

    // Header section with gradient-like effect
    pdf.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    pdf.rect(0, 0, 210, 60, 'F');
    
    // Decorative elements
    pdf.setFillColor(255, 255, 255, 0.1);
    pdf.circle(180, 20, 25, 'F');
    pdf.circle(200, 45, 15, 'F');

    // TrekNTiks Logo/Brand
    pdf.setTextColor(255, 255, 255);
    pdf.setFontSize(28);
    pdf.setFont('helvetica', 'bold');
    pdf.text('TrekNTiks', 20, 30);
    
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'normal');
    pdf.text('Your Premium Event Experience', 20, 40);

    // Ticket number badge
    pdf.setFillColor(255, 255, 255);
    pdf.roundedRect(140, 15, 50, 20, 3, 3, 'F');
    pdf.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'bold');
    pdf.text(`TICKET ${ticketNumber}/${booking.quantity}`, 145, 27);

    // Main content area
    pdf.setFillColor(255, 255, 255);
    pdf.roundedRect(15, 70, 180, 180, 5, 5, 'F');
    
    // Drop shadow effect
    pdf.setFillColor(0, 0, 0, 0.1);
    pdf.roundedRect(17, 72, 180, 180, 5, 5, 'F');

    // Event title section
    pdf.setTextColor(darkGray[0], darkGray[1], darkGray[2]);
    pdf.setFontSize(20);
    pdf.setFont('helvetica', 'bold');
    
    // Handle long event titles
    const eventTitle = booking.event.title;
    const maxWidth = 120;
    const titleLines = pdf.splitTextToSize(eventTitle, maxWidth);
    
    let yPos = 95;
    titleLines.forEach((line, index) => {
      pdf.text(line, 25, yPos + (index * 8));
    });
    
    yPos += (titleLines.length * 8) + 10;

    // Event details in a structured layout
    pdf.setFontSize(11);
    pdf.setFont('helvetica', 'normal');
    
    const eventDate = new Date(booking.event.eventDate);
    const eventDetails = [
      {
        icon: '📅',
        label: 'Date & Time',
        value: eventDate.toLocaleDateString('en-US', {
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        }) + ' at ' + eventDate.toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit'
        })
      },
      {
        icon: '📍',
        label: 'Venue',
        value: booking.event.venue?.name || 'Venue TBD'
      },
      {
        icon: '🏢',
        label: 'Address',
        value: `${booking.event.venue?.address || 'Address TBD'}, ${booking.event.venue?.city || 'City TBD'}`
      },
      {
        icon: '🎫',
        label: 'Booking Reference',
        value: booking.bookingReference
      }
    ];

    eventDetails.forEach((detail, index) => {
      const currentY = yPos + (index * 18);
      
      // Icon background
      pdf.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2], 0.1);
      pdf.circle(30, currentY - 2, 4, 'F');
      
      // Labels and values
      pdf.setTextColor(lightGray[0], lightGray[1], lightGray[2]);
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(9);
      pdf.text(detail.label.toUpperCase(), 40, currentY - 4);
      
      pdf.setTextColor(darkGray[0], darkGray[1], darkGray[2]);
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(10);
      const valueLines = pdf.splitTextToSize(detail.value, 100);
      valueLines.forEach((line, lineIndex) => {
        pdf.text(line, 40, currentY + 4 + (lineIndex * 5));
      });
    });

    // QR Code section
    const qrX = 140;
    const qrY = 120;
    
    // QR Code background
    pdf.setFillColor(248, 250, 252);
    pdf.roundedRect(qrX - 5, qrY - 5, 50, 70, 3, 3, 'F');
    
    // QR Code
    pdf.addImage(qrCodeDataURL, 'PNG', qrX, qrY, 40, 40);
    
    // QR Code label
    pdf.setTextColor(lightGray[0], lightGray[1], lightGray[2]);
    pdf.setFontSize(8);
    pdf.setFont('helvetica', 'bold');
    pdf.text('SCAN FOR ENTRY', qrX + 5, qrY + 50);

    // Ticket details section
    yPos = 200;
    pdf.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2], 0.05);
    pdf.roundedRect(20, yPos, 170, 35, 3, 3, 'F');
    
    pdf.setTextColor(darkGray[0], darkGray[1], darkGray[2]);
    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'bold');
    pdf.text('TICKET INFORMATION', 25, yPos + 10);
    
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(9);
    
    const ticketInfo = [
      `Amount Paid: ${currencyService.formatAmount(parseFloat(booking.totalAmount / booking.quantity))} (Total: ${currencyService.formatAmount(parseFloat(booking.totalAmount))})`,
      `Booking Date: ${new Date(booking.createdAt).toLocaleDateString()}`,
      `Status: ${booking.bookingStatus.toUpperCase()}`,
      `Ticket ${ticketNumber} of ${booking.quantity} tickets`
    ];
    
    ticketInfo.forEach((info, index) => {
      pdf.text(info, 25, yPos + 18 + (index * 5));
    });

    // Terms section
    yPos = 245;
    pdf.setTextColor(lightGray[0], lightGray[1], lightGray[2]);
    pdf.setFontSize(8);
    pdf.setFont('helvetica', 'bold');
    pdf.text('IMPORTANT TERMS & CONDITIONS', 20, yPos);
    
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(7);
    const terms = [
      '• Present this ticket and valid ID for entry • Arrive 30 minutes early • Non-transferable without proper authorization',
      '• No outside food/beverages • Management reserves right to refuse entry • Lost tickets cannot be replaced'
    ];
    
    terms.forEach((term, index) => {
      pdf.text(term, 20, yPos + 8 + (index * 4));
    });

    // Footer
    pdf.setTextColor(lightGray[0], lightGray[1], lightGray[2]);
    pdf.setFontSize(7);
    pdf.text(`Generated on ${new Date().toLocaleString()} | TrekNTiks.com | Support: trekntiks@gmail.com`, 20, 285);
    
    // Decorative border
    pdf.setDrawColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    pdf.setLineWidth(0.5);
    pdf.roundedRect(10, 10, 190, 277, 5, 5, 'S');
  }

  async generateTicketPDF(booking) {
    return this.generateProfessionalTicketPDF(booking);
  }

  async generateIndividualTicketPDF(booking, ticketNumber) {
    return this.generateProfessionalTicketPDF(booking, ticketNumber);
  }

  async downloadTicket(booking, ticketNumber = null) {
    try {
      const pdf = await this.generateProfessionalTicketPDF(booking, ticketNumber);
      const fileName = ticketNumber 
        ? `TrekNTiks_Ticket_${booking.bookingReference}_${ticketNumber}.pdf`
        : `TrekNTiks_Tickets_${booking.bookingReference}_All.pdf`;
      pdf.save(fileName);
    } catch (error) {
      console.error('Error downloading ticket:', error);
      throw error;
    }
  }

  async shareTicket(booking, ticketNumber = null) {
    try {
      const pdf = await this.generateProfessionalTicketPDF(booking, ticketNumber);
      const pdfBlob = pdf.output('blob');
      
      const fileName = ticketNumber 
        ? `TrekNTiks_Ticket_${booking.bookingReference}_${ticketNumber}.pdf`
        : `TrekNTiks_Tickets_${booking.bookingReference}_All.pdf`;
      
      if (navigator.share && navigator.canShare) {
        const file = new File([pdfBlob], fileName, {
          type: 'application/pdf'
        });
        
        if (navigator.canShare({ files: [file] })) {
          const shareText = ticketNumber 
            ? `Here's ticket ${ticketNumber} for ${booking.event.title}`
            : `Here are my tickets for ${booking.event.title}`;
            
          await navigator.share({
            title: `Event Ticket - ${booking.event.title}`,
            text: shareText,
            files: [file]
          });
          return;
        }
      }
      
      // Fallback: Create download link
      const url = URL.createObjectURL(pdfBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error sharing ticket:', error);
      throw error;
    }
  }

  generateTicketQR(booking, ticketNumber = null) {
    const qrData = {
      bookingId: booking.id,
      reference: booking.bookingReference,
      eventId: booking.event.id,
      ticketNumber: ticketNumber || 1,
      totalTickets: booking.quantity,
      timestamp: Date.now()
    };
    
    return QRCode.toDataURL(JSON.stringify(qrData), {
      width: 200,
      margin: 2,
      color: {
        dark: '#1f2937',
        light: '#ffffff'
      }
    });
  }

  // New method to get individual ticket info
  getIndividualTicketInfo(booking, ticketNumber) {
    return {
      ...booking,
      ticketNumber,
      individualPrice: parseFloat(booking.totalAmount / booking.quantity).toFixed(2),
      isIndividual: true
    };
  }
}

export default new TicketService();