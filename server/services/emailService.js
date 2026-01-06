const nodemailer = require('nodemailer');

class EmailService {
  constructor() {
    this.transporter = null;
    this.isConfigured = false;
    this.initializeTransporter();
  }

  initializeTransporter() {
    // Check if email configuration is available
    if (process.env.EMAIL_HOST && process.env.EMAIL_USER && process.env.EMAIL_PASS) {
      this.transporter = nodemailer.createTransport({
        host: process.env.EMAIL_HOST,
        port: parseInt(process.env.EMAIL_PORT) || 587,
        secure: process.env.EMAIL_SECURE === 'true', // true for 465, false for other ports
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS
        }
      });
      this.isConfigured = true;
      console.log('📧 Email service configured successfully');
    } else {
      console.log('📧 Email service running in mock mode (no configuration found)');
    }
  }

  async sendEmail(to, subject, html) {
    if (!this.isConfigured) {
      console.log('📧 [MOCK] Email would be sent:');
      console.log(`   To: ${to}`);
      console.log(`   Subject: ${subject}`);
      return { success: true, mock: true };
    }

    try {
      const info = await this.transporter.sendMail({
        from: `"TrekNTiks" <${process.env.EMAIL_USER}>`,
        to,
        subject,
        html
      });
      console.log('📧 Email sent:', info.messageId);
      return { success: true, messageId: info.messageId };
    } catch (error) {
      console.error('📧 Email sending failed:', error);
      return { success: false, error: error.message };
    }
  }

  getEmailTemplate(content) {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; background-color: #f4f4f4; margin: 0; padding: 0; }
          .container { max-width: 600px; margin: 20px auto; background: white; border-radius: 10px; overflow: hidden; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; }
          .header h1 { margin: 0; font-size: 28px; }
          .content { padding: 30px; }
          .event-card { background: #f8f9fa; border-left: 4px solid #667eea; padding: 20px; margin: 20px 0; border-radius: 5px; }
          .event-card h2 { margin-top: 0; color: #667eea; }
          .detail-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #eee; }
          .detail-label { font-weight: bold; color: #666; }
          .detail-value { color: #333; }
          .button { display: inline-block; padding: 12px 30px; background: #667eea; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .footer { background: #f8f9fa; padding: 20px; text-align: center; color: #666; font-size: 14px; }
          .qr-code { text-align: center; margin: 20px 0; }
          .qr-code img { max-width: 200px; }
        </style>
      </head>
      <body>
        <div class="container">
          ${content}
          <div class="footer">
            <p>© ${new Date().getFullYear()} TrekNTiks. All rights reserved.</p>
            <p>This is an automated email. Please do not reply.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  async sendBookingConfirmation(booking, user, event) {
    const eventDate = new Date(event.eventDate).toLocaleDateString('en-IN', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    const content = `
      <div class="header">
        <h1>🎉 Booking Confirmed!</h1>
      </div>
      <div class="content">
        <p>Dear ${user.firstName} ${user.lastName},</p>
        <p>Your booking has been confirmed! We're excited to see you at the event.</p>
        
        <div class="event-card">
          <h2>${event.title}</h2>
          <div class="detail-row">
            <span class="detail-label">Booking Reference:</span>
            <span class="detail-value">${booking.bookingReference}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Event Date:</span>
            <span class="detail-value">${eventDate}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Venue:</span>
            <span class="detail-value">${event.venue?.name || 'TBA'}, ${event.venue?.city || ''}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Number of Tickets:</span>
            <span class="detail-value">${booking.numberOfTickets}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Total Amount:</span>
            <span class="detail-value">₹${booking.totalAmount}</span>
          </div>
        </div>

        ${booking.qrCode ? `
          <div class="qr-code">
            <h3>Your Ticket QR Code</h3>
            <img src="${booking.qrCode}" alt="QR Code" />
            <p>Show this QR code at the venue entrance</p>
          </div>
        ` : ''}

        <p style="text-align: center;">
          <a href="${process.env.CLIENT_URL}/bookings/${booking.id}" class="button">View Booking Details</a>
        </p>

        <p><strong>Important Information:</strong></p>
        <ul>
          <li>Please arrive 15 minutes before the event starts</li>
          <li>Carry a valid ID proof for verification</li>
          <li>Show your QR code or booking reference at the entrance</li>
        </ul>
      </div>
    `;

    return await this.sendEmail(
      user.email,
      `Booking Confirmed - ${event.title}`,
      this.getEmailTemplate(content)
    );
  }

  async sendEventReminder(booking, user, event) {
    const eventDate = new Date(event.eventDate).toLocaleDateString('en-IN', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    const content = `
      <div class="header">
        <h1>⏰ Event Reminder</h1>
      </div>
      <div class="content">
        <p>Dear ${user.firstName} ${user.lastName},</p>
        <p>This is a friendly reminder that your event is happening tomorrow!</p>
        
        <div class="event-card">
          <h2>${event.title}</h2>
          <div class="detail-row">
            <span class="detail-label">Event Date:</span>
            <span class="detail-value">${eventDate}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Venue:</span>
            <span class="detail-value">${event.venue?.name || 'TBA'}, ${event.venue?.city || ''}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Booking Reference:</span>
            <span class="detail-value">${booking.bookingReference}</span>
          </div>
        </div>

        <p style="text-align: center;">
          <a href="${process.env.CLIENT_URL}/bookings/${booking.id}" class="button">View Your Ticket</a>
        </p>

        <p><strong>Don't forget to:</strong></p>
        <ul>
          <li>Arrive 15 minutes early</li>
          <li>Bring your QR code or booking reference</li>
          <li>Carry a valid ID proof</li>
        </ul>

        <p>See you there! 🎉</p>
      </div>
    `;

    return await this.sendEmail(
      user.email,
      `Reminder: ${event.title} is Tomorrow!`,
      this.getEmailTemplate(content)
    );
  }

  async sendPaymentReceipt(booking, user, event) {
    const content = `
      <div class="header">
        <h1>💳 Payment Receipt</h1>
      </div>
      <div class="content">
        <p>Dear ${user.firstName} ${user.lastName},</p>
        <p>Thank you for your payment. Here's your receipt:</p>
        
        <div class="event-card">
          <h2>Payment Details</h2>
          <div class="detail-row">
            <span class="detail-label">Receipt Number:</span>
            <span class="detail-value">${booking.bookingReference}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Event:</span>
            <span class="detail-value">${event.title}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Number of Tickets:</span>
            <span class="detail-value">${booking.numberOfTickets}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Ticket Price:</span>
            <span class="detail-value">₹${event.price}</span>
          </div>
          ${booking.discountAmount ? `
          <div class="detail-row">
            <span class="detail-label">Discount:</span>
            <span class="detail-value">-₹${booking.discountAmount}</span>
          </div>
          ` : ''}
          <div class="detail-row">
            <span class="detail-label"><strong>Total Paid:</strong></span>
            <span class="detail-value"><strong>₹${booking.totalAmount}</strong></span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Payment Date:</span>
            <span class="detail-value">${new Date(booking.createdAt).toLocaleDateString('en-IN')}</span>
          </div>
        </div>

        <p>This receipt is for your records. No action is required.</p>
      </div>
    `;

    return await this.sendEmail(
      user.email,
      `Payment Receipt - ${booking.bookingReference}`,
      this.getEmailTemplate(content)
    );
  }

  async sendCancellationNotification(booking, user, event) {
    const content = `
      <div class="header">
        <h1>❌ Booking Cancelled</h1>
      </div>
      <div class="content">
        <p>Dear ${user.firstName} ${user.lastName},</p>
        <p>Your booking has been cancelled as requested.</p>
        
        <div class="event-card">
          <h2>Cancellation Details</h2>
          <div class="detail-row">
            <span class="detail-label">Booking Reference:</span>
            <span class="detail-value">${booking.bookingReference}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Event:</span>
            <span class="detail-value">${event.title}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Refund Amount:</span>
            <span class="detail-value">₹${booking.totalAmount}</span>
          </div>
          <div class="detail-row">
            <span class="detail-label">Cancellation Date:</span>
            <span class="detail-value">${new Date().toLocaleDateString('en-IN')}</span>
          </div>
        </div>

        <p><strong>Refund Information:</strong></p>
        <ul>
          <li>Your refund will be processed within 5-7 business days</li>
          <li>The amount will be credited to your original payment method</li>
          <li>You will receive a confirmation once the refund is processed</li>
        </ul>

        <p>We're sorry to see you go. We hope to see you at another event soon!</p>

        <p style="text-align: center;">
          <a href="${process.env.CLIENT_URL}/events" class="button">Browse More Events</a>
        </p>
      </div>
    `;

    return await this.sendEmail(
      user.email,
      `Booking Cancelled - ${event.title}`,
      this.getEmailTemplate(content)
    );
  }

  async sendWelcomeEmail(user) {
    const content = `
      <div class="header">
        <h1>🎉 Welcome to TrekNTiks!</h1>
      </div>
      <div class="content">
        <p>Dear ${user.firstName} ${user.lastName},</p>
        <p>Welcome to TrekNTiks! We're thrilled to have you join our community of event enthusiasts.</p>
        
        <div class="event-card">
          <h2>Get Started</h2>
          <p>Here's what you can do on TrekNTiks:</p>
          <ul>
            <li>🎫 Browse and book tickets for amazing events</li>
            <li>❤️ Save events to your wishlist</li>
            <li>👥 Follow your favorite organizers</li>
            <li>⭐ Leave reviews for events you've attended</li>
            <li>💰 Use discount coupons for great deals</li>
          </ul>
        </div>

        <p style="text-align: center;">
          <a href="${process.env.CLIENT_URL}/events" class="button">Explore Events</a>
        </p>

        <p>If you have any questions, feel free to reach out to our support team.</p>
        <p>Happy event hunting! 🎉</p>
      </div>
    `;

    return await this.sendEmail(
      user.email,
      'Welcome to TrekNTiks!',
      this.getEmailTemplate(content)
    );
  }
}

module.exports = new EmailService();
