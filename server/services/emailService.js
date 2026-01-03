// Simple Mock Email Service for development
class EmailService {
  constructor() {
    console.log('📧 Email service running in mock mode');
  }

  async sendBookingConfirmation(booking, user, event) {
    console.log('📧 [MOCK] Booking Confirmation Email');
    console.log(`   To: ${user.email}`);
    console.log(`   Event: ${event.title}`);
    console.log(`   Reference: ${booking.bookingReference}`);
    console.log(`   Amount: $${booking.totalAmount}`);
  }

  async sendEventReminder(booking, user, event) {
    console.log('📧 [MOCK] Event Reminder Email');
    console.log(`   To: ${user.email}`);
    console.log(`   Event: ${event.title} - Tomorrow!`);
  }

  async sendPaymentReceipt(booking, user, event) {
    console.log('📧 [MOCK] Payment Receipt Email');
    console.log(`   To: ${user.email}`);
    console.log(`   Receipt: ${booking.bookingReference}`);
  }

  async sendCancellationNotification(booking, user, event) {
    console.log('📧 [MOCK] Cancellation Email');
    console.log(`   To: ${user.email}`);
    console.log(`   Cancelled: ${event.title}`);
  }
}

module.exports = new EmailService();