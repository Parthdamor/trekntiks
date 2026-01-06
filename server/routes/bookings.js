const express = require('express');
const { query } = require('../config/database');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const { validateBooking, validateId, validatePagination } = require('../middleware/validation');
const emailService = require('../services/emailService');
const QRCode = require('qrcode');

const router = express.Router();

// Generate unique booking reference
const generateBookingReference = () => {
  const timestamp = Date.now().toString(36);
  const randomStr = Math.random().toString(36).substring(2, 8);
  return `EVT-${timestamp}-${randomStr}`.toUpperCase();
};

// Generate QR code for booking
const generateBookingQRCode = async (bookingData) => {
  try {
    const qrData = {
      bookingId: bookingData.id,
      bookingReference: bookingData.bookingReference,
      eventId: bookingData.eventId,
      userId: bookingData.userId,
      quantity: bookingData.quantity,
      eventTitle: bookingData.eventTitle,
      eventDate: bookingData.eventDate,
      venue: bookingData.venue,
      validationUrl: `${process.env.CLIENT_URL}/validate-ticket/${bookingData.bookingReference}`
    };
    
    const qrCodeDataURL = await QRCode.toDataURL(JSON.stringify(qrData), {
      errorCorrectionLevel: 'M',
      type: 'image/png',
      quality: 0.92,
      margin: 1,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      }
    });
    
    return qrCodeDataURL;
  } catch (error) {
    console.error('QR Code generation error:', error);
    return null;
  }
};

// Create new booking
router.post('/', authenticateToken, validateBooking, async (req, res) => {
  const client = await require('../config/database').getClient();
  
  try {
    await client.query('BEGIN');

    const { eventId, quantity, specialRequests, ticketTypeId, ticketTypeName } = req.body;
    const userId = req.user.id;

    // Get event details and check availability
    const eventResult = await client.query(
      `SELECT id, title, price, available_tickets, event_date, status 
       FROM events WHERE id = $1 AND status = 'active'`,
      [eventId]
    );

    if (eventResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ message: 'Event not found or not available' });
    }

    const event = eventResult.rows[0];

    // Check if event is in the future
    if (new Date(event.event_date) <= new Date()) {
      await client.query('ROLLBACK');
      return res.status(400).json({ message: 'Cannot book tickets for past events' });
    }

    // If ticket type is specified, validate it and check its availability
    let ticketTypePrice = event.price;
    let ticketTypeAvailable = event.available_tickets;
    
    if (ticketTypeId) {
      const ticketTypeResult = await client.query(
        `SELECT id, name, price, available_tickets, is_active 
         FROM ticket_types 
         WHERE id = $1 AND event_id = $2 AND is_active = true`,
        [ticketTypeId, eventId]
      );

      if (ticketTypeResult.rows.length === 0) {
        await client.query('ROLLBACK');
        return res.status(400).json({ message: 'Selected ticket type is not available' });
      }

      const ticketType = ticketTypeResult.rows[0];
      ticketTypePrice = ticketType.price;
      ticketTypeAvailable = ticketType.available_tickets;

      // Check ticket type availability
      if (ticketTypeAvailable < quantity) {
        await client.query('ROLLBACK');
        return res.status(400).json({ 
          message: `Not enough ${ticketType.name} tickets available`,
          available: ticketTypeAvailable,
          requested: quantity
        });
      }
    } else {
      // Check general event ticket availability
      if (event.available_tickets < quantity) {
        await client.query('ROLLBACK');
        return res.status(400).json({ 
          message: 'Not enough tickets available',
          available: event.available_tickets,
          requested: quantity
        });
      }
    }

    // Calculate total amount and handle coupons
    const { paymentMethod, paymentDetails, couponId, discountAmount } = req.body;
    const originalAmount = parseFloat(ticketTypePrice) * quantity;
    const finalDiscountAmount = discountAmount || 0;
    const totalAmount = originalAmount - finalDiscountAmount;
    const bookingReference = generateBookingReference();

    // Create booking with payment details including ticket type
    const bookingResult = await client.query(
      `INSERT INTO bookings (
        user_id, event_id, quantity, total_amount, booking_reference, special_requests,
        payment_method, payment_status, transaction_id, payment_details,
        ticket_type_id, ticket_type_name
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) RETURNING id`,
      [
        userId, eventId, quantity, totalAmount, bookingReference, specialRequests,
        paymentMethod || 'card', 'completed', 
        paymentDetails?.transactionId || `TXN${Date.now()}`,
        JSON.stringify(paymentDetails || {}),
        ticketTypeId || null,
        ticketTypeName || null
      ]
    );

    const bookingId = bookingResult.rows[0].id;

    // If coupon is used, record the usage with the booking ID
    if (couponId && finalDiscountAmount > 0) {
      try {
        await client.query(
          `INSERT INTO coupon_usage (coupon_id, user_id, booking_id, discount_amount)
           VALUES ($1, $2, $3, $4)`,
          [couponId, userId, bookingId, finalDiscountAmount]
        );
      } catch (couponError) {
        // If there's a unique constraint error, it means user already used this coupon
        // But we should have caught this in validation, so log it
        console.error('Coupon usage recording error:', couponError);
        // Don't fail the booking, just log the error
      }
    }

    // Update available tickets for both event and ticket type
    await client.query(
      'UPDATE events SET available_tickets = available_tickets - $1 WHERE id = $2',
      [quantity, eventId]
    );

    // If ticket type is used, also update ticket type availability
    if (ticketTypeId) {
      await client.query(
        'UPDATE ticket_types SET available_tickets = available_tickets - $1 WHERE id = $2',
        [quantity, ticketTypeId]
      );
    }

    // Create notification for user
    await client.query(
      `INSERT INTO notifications (user_id, title, message, type, related_id, related_type)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        userId,
        'Booking Confirmed',
        `Your booking for "${event.title}" has been confirmed. Reference: ${bookingReference}`,
        'booking',
        bookingId,
        'booking'
      ]
    );

    await client.query('COMMIT');

    // Send confirmation email (async, don't wait for it)
    setImmediate(async () => {
      try {
        const userResult = await query('SELECT * FROM users WHERE id = $1', [userId]);
        const eventWithVenue = await query(
          `SELECT e.*, v.name as venue_name, v.address as venue_address 
           FROM events e 
           LEFT JOIN venues v ON e.venue_id = v.id 
           WHERE e.id = $1`,
          [eventId]
        );
        
        if (userResult.rows.length > 0 && eventWithVenue.rows.length > 0) {
          const user = userResult.rows[0];
          const eventData = eventWithVenue.rows[0];
          const booking = {
            bookingReference,
            quantity,
            totalAmount,
            paymentMethod,
            transactionId: paymentDetails?.transactionId,
            createdAt: new Date()
          };
          
          await emailService.sendBookingConfirmation(booking, user, {
            ...eventData,
            venue: {
              name: eventData.venue_name,
              address: eventData.venue_address
            }
          });
        }
      } catch (emailError) {
        console.error('Failed to send confirmation email:', emailError);
      }
    });

    // Generate QR code for the booking
    let qrCodeData = null;
    try {
      qrCodeData = await generateBookingQRCode({
        id: bookingId,
        bookingReference,
        eventId,
        userId,
        quantity,
        eventTitle: event.title,
        eventDate: event.event_date,
        venue: 'Event Venue' // Will be enhanced with actual venue data
      });

      // Save QR code to database if generated successfully and column exists
      if (qrCodeData) {
        try {
          await query(
            'UPDATE bookings SET qr_code = $1 WHERE id = $2',
            [qrCodeData, bookingId]
          );
        } catch (qrUpdateError) {
          // If qr_code column doesn't exist, just log and continue
          if (qrUpdateError.message.includes('qr_code') || qrUpdateError.message.includes('column')) {
            console.log('qr_code column not found, skipping QR code storage');
          } else {
            throw qrUpdateError;
          }
        }
      }
    } catch (qrError) {
      console.error('QR code generation error:', qrError);
      // Don't fail the booking if QR code generation fails
    }

    res.status(201).json({
      message: 'Booking created successfully',
      booking: {
        id: bookingId,
        reference: bookingReference,
        eventTitle: event.title,
        quantity,
        totalAmount,
        originalAmount,
        discountAmount: finalDiscountAmount,
        status: 'confirmed',
        qrCode: qrCodeData
      }
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Create booking error:', error);
    res.status(500).json({ message: 'Failed to create booking' });
  } finally {
    client.release();
  }
});

// Get user's bookings
router.get('/my-bookings', authenticateToken, validatePagination, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;
    const status = req.query.status;

    let whereClause = 'WHERE b.user_id = $1';
    let queryParams = [req.user.id];

    if (status) {
      whereClause += ' AND b.booking_status = $2';
      queryParams.push(status);
    }

    // Get total count
    const countQuery = `
      SELECT COUNT(*) as total FROM bookings b ${whereClause}
    `;
    const countResult = await query(countQuery, queryParams);
    const totalBookings = parseInt(countResult.rows[0].total);

    // Get bookings
    const bookingsQuery = `
      SELECT 
        b.id, b.quantity, b.total_amount, b.booking_status, b.payment_status,
        b.booking_reference, b.special_requests, b.created_at,
        e.id as event_id, e.title as event_title, e.event_date, e.image_url,
        v.name as venue_name, v.city as venue_city
      FROM bookings b
      JOIN events e ON b.event_id = e.id
      JOIN venues v ON e.venue_id = v.id
      ${whereClause}
      ORDER BY b.created_at DESC
      LIMIT $${queryParams.length + 1} OFFSET $${queryParams.length + 2}
    `;

    queryParams.push(limit, offset);
    const bookingsResult = await query(bookingsQuery, queryParams);

    const bookings = bookingsResult.rows.map(booking => ({
      id: booking.id,
      quantity: booking.quantity,
      totalAmount: parseFloat(booking.total_amount),
      bookingStatus: booking.booking_status,
      paymentStatus: booking.payment_status,
      bookingReference: booking.booking_reference,
      specialRequests: booking.special_requests,
      createdAt: booking.created_at,
      event: {
        id: booking.event_id,
        title: booking.event_title,
        eventDate: booking.event_date,
        imageUrl: booking.image_url,
        venue: {
          name: booking.venue_name,
          city: booking.venue_city
        }
      }
    }));

    res.json({
      bookings,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalBookings / limit),
        totalBookings,
        hasNext: page < Math.ceil(totalBookings / limit),
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get user bookings error:', error);
    res.status(500).json({ message: 'Failed to fetch bookings' });
  }
});

// Get single booking details
router.get('/:id', authenticateToken, validateId, async (req, res) => {
  try {
    const bookingId = req.params.id;

    const bookingQuery = `
      SELECT 
        b.*, 
        e.title as event_title, e.description as event_description, 
        e.event_date, e.end_date, e.image_url, e.age_restriction,
        v.name as venue_name, v.address as venue_address, 
        v.city as venue_city, v.state as venue_state,
        c.name as category_name,
        u.first_name as organizer_first_name, u.last_name as organizer_last_name
      FROM bookings b
      JOIN events e ON b.event_id = e.id
      JOIN venues v ON e.venue_id = v.id
      JOIN categories c ON e.category_id = c.id
      JOIN users u ON e.organizer_id = u.id
      WHERE b.id = $1 AND (b.user_id = $2 OR $3 = 'admin')
    `;

    const result = await query(bookingQuery, [bookingId, req.user.id, req.user.role]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    const booking = result.rows[0];

    const bookingData = {
      id: booking.id,
      quantity: booking.quantity,
      totalAmount: parseFloat(booking.total_amount),
      bookingStatus: booking.booking_status,
      paymentStatus: booking.payment_status,
      paymentMethod: booking.payment_method,
      transactionId: booking.transaction_id,
      bookingReference: booking.booking_reference,
      specialRequests: booking.special_requests,
      createdAt: booking.created_at,
      updatedAt: booking.updated_at,
      event: {
        id: booking.event_id,
        title: booking.event_title,
        description: booking.event_description,
        eventDate: booking.event_date,
        endDate: booking.end_date,
        imageUrl: booking.image_url,
        ageRestriction: booking.age_restriction,
        category: booking.category_name,
        venue: {
          name: booking.venue_name,
          address: booking.venue_address,
          city: booking.venue_city,
          state: booking.venue_state
        },
        organizer: {
          firstName: booking.organizer_first_name,
          lastName: booking.organizer_last_name
        }
      }
    };

    res.json(bookingData);
  } catch (error) {
    console.error('Get booking error:', error);
    res.status(500).json({ message: 'Failed to fetch booking' });
  }
});

// Cancel booking
router.put('/:id/cancel', authenticateToken, validateId, async (req, res) => {
  const client = await require('../config/database').getClient();
  
  try {
    await client.query('BEGIN');

    const bookingId = req.params.id;

    // Get booking details
    const bookingResult = await client.query(
      `SELECT b.*, e.title as event_title, e.event_date 
       FROM bookings b 
       JOIN events e ON b.event_id = e.id
       WHERE b.id = $1 AND (b.user_id = $2 OR $3 = 'admin')`,
      [bookingId, req.user.id, req.user.role]
    );

    if (bookingResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ message: 'Booking not found' });
    }

    const booking = bookingResult.rows[0];

    if (booking.booking_status === 'cancelled') {
      await client.query('ROLLBACK');
      return res.status(400).json({ message: 'Booking is already cancelled' });
    }

    // Check if event is more than 24 hours away
    const eventDate = new Date(booking.event_date);
    const now = new Date();
    const hoursUntilEvent = (eventDate - now) / (1000 * 60 * 60);

    if (hoursUntilEvent < 24) {
      await client.query('ROLLBACK');
      return res.status(400).json({ 
        message: 'Cannot cancel booking less than 24 hours before the event' 
      });
    }

    // Update booking status
    await client.query(
      'UPDATE bookings SET booking_status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
      ['cancelled', bookingId]
    );

    // Return tickets to available pool
    await client.query(
      'UPDATE events SET available_tickets = available_tickets + $1 WHERE id = $2',
      [booking.quantity, booking.event_id]
    );

    // Create notification
    await client.query(
      `INSERT INTO notifications (user_id, title, message, type, related_id, related_type)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        booking.user_id,
        'Booking Cancelled',
        `Your booking for "${booking.event_title}" has been cancelled. Reference: ${booking.booking_reference}`,
        'booking',
        bookingId,
        'booking'
      ]
    );

    await client.query('COMMIT');

    res.json({ message: 'Booking cancelled successfully' });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Cancel booking error:', error);
    res.status(500).json({ message: 'Failed to cancel booking' });
  } finally {
    client.release();
  }
});

// Organizer: Get bookings for organizer's events
router.get('/organizer/all', authenticateToken, validatePagination, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;
    const status = req.query.status;
    const search = req.query.search;

    // Check if user is organizer or admin
    if (req.user.role !== 'organizer' && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied. Organizer role required.' });
    }

    let whereConditions = ['e.organizer_id = $1'];
    let queryParams = [req.user.id];
    let paramCount = 1;

    if (status) {
      paramCount++;
      whereConditions.push(`b.booking_status = $${paramCount}`);
      queryParams.push(status);
    }

    if (search) {
      paramCount++;
      whereConditions.push(`(u.first_name ILIKE $${paramCount} OR u.last_name ILIKE $${paramCount} OR u.email ILIKE $${paramCount} OR e.title ILIKE $${paramCount} OR b.booking_reference ILIKE $${paramCount})`);
      queryParams.push(`%${search}%`);
    }

    const whereClause = `WHERE ${whereConditions.join(' AND ')}`;

    // Get total count
    const countQuery = `
      SELECT COUNT(*) as total 
      FROM bookings b 
      JOIN events e ON b.event_id = e.id 
      JOIN users u ON b.user_id = u.id 
      ${whereClause}
    `;
    const countResult = await query(countQuery, queryParams);
    const totalBookings = parseInt(countResult.rows[0].total);

    // Get bookings
    const bookingsQuery = `
      SELECT 
        b.id, b.quantity, b.total_amount, b.booking_status, b.payment_status,
        b.booking_reference, b.created_at, b.event_id,
        e.title as event_title, e.event_date,
        u.first_name, u.last_name, u.email,
        v.name as venue_name
      FROM bookings b
      JOIN events e ON b.event_id = e.id
      JOIN users u ON b.user_id = u.id
      JOIN venues v ON e.venue_id = v.id
      ${whereClause}
      ORDER BY b.created_at DESC
      LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}
    `;

    queryParams.push(limit, offset);
    const bookingsResult = await query(bookingsQuery, queryParams);

    const bookings = bookingsResult.rows.map(booking => ({
      id: booking.id,
      eventId: booking.event_id,
      quantity: booking.quantity,
      totalAmount: parseFloat(booking.total_amount),
      bookingStatus: booking.booking_status,
      paymentStatus: booking.payment_status,
      bookingReference: booking.booking_reference,
      createdAt: booking.created_at,
      eventTitle: booking.event_title,
      eventDate: booking.event_date,
      customerName: `${booking.first_name} ${booking.last_name}`,
      customerEmail: booking.email,
      venueName: booking.venue_name
    }));

    res.json({
      bookings,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalBookings / limit),
        totalBookings,
        hasNext: page < Math.ceil(totalBookings / limit),
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get organizer bookings error:', error);
    res.status(500).json({ message: 'Failed to fetch organizer bookings' });
  }
});

// Admin: Get all bookings
router.get('/admin/all', authenticateToken, requireAdmin, validatePagination, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;
    const status = req.query.status;
    const eventId = req.query.eventId;

    let whereConditions = [];
    let queryParams = [];
    let paramCount = 0;

    if (status) {
      paramCount++;
      whereConditions.push(`b.booking_status = $${paramCount}`);
      queryParams.push(status);
    }

    if (eventId) {
      paramCount++;
      whereConditions.push(`b.event_id = $${paramCount}`);
      queryParams.push(eventId);
    }

    const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

    // Get total count
    const countQuery = `SELECT COUNT(*) as total FROM bookings b ${whereClause}`;
    const countResult = await query(countQuery, queryParams);
    const totalBookings = parseInt(countResult.rows[0].total);

    // Get bookings
    const bookingsQuery = `
      SELECT 
        b.id, b.quantity, b.total_amount, b.booking_status, b.payment_status,
        b.booking_reference, b.created_at,
        e.title as event_title, e.event_date,
        u.first_name, u.last_name, u.email,
        v.name as venue_name
      FROM bookings b
      JOIN events e ON b.event_id = e.id
      JOIN users u ON b.user_id = u.id
      JOIN venues v ON e.venue_id = v.id
      ${whereClause}
      ORDER BY b.created_at DESC
      LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}
    `;

    queryParams.push(limit, offset);
    const bookingsResult = await query(bookingsQuery, queryParams);

    const bookings = bookingsResult.rows.map(booking => ({
      id: booking.id,
      quantity: booking.quantity,
      totalAmount: parseFloat(booking.total_amount),
      bookingStatus: booking.booking_status,
      paymentStatus: booking.payment_status,
      bookingReference: booking.booking_reference,
      createdAt: booking.created_at,
      event: {
        title: booking.event_title,
        eventDate: booking.event_date,
        venue: booking.venue_name
      },
      user: {
        firstName: booking.first_name,
        lastName: booking.last_name,
        email: booking.email
      }
    }));

    res.json({
      bookings,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalBookings / limit),
        totalBookings,
        hasNext: page < Math.ceil(totalBookings / limit),
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get all bookings error:', error);
    res.status(500).json({ message: 'Failed to fetch bookings' });
  }
});

// Validate ticket by booking reference
router.get('/validate/:reference', async (req, res) => {
  try {
    const { reference } = req.params;

    const bookingResult = await query(
      `SELECT 
        b.id, b.booking_reference, b.quantity, b.total_amount, b.booking_status,
        b.created_at, b.qr_code,
        e.title as event_title, e.event_date, e.status as event_status,
        u.first_name, u.last_name, u.email,
        v.name as venue_name
      FROM bookings b
      JOIN events e ON b.event_id = e.id
      JOIN users u ON b.user_id = u.id
      LEFT JOIN venues v ON e.venue_id = v.id
      WHERE b.booking_reference = $1`,
      [reference.toUpperCase()]
    );

    if (bookingResult.rows.length === 0) {
      return res.status(404).json({
        valid: false,
        message: 'Booking not found'
      });
    }

    const booking = bookingResult.rows[0];

    // Check if booking is valid
    const isValid = booking.booking_status === 'confirmed' && 
                   booking.event_status === 'active' &&
                   new Date(booking.event_date) > new Date();

    if (!isValid) {
      let message = 'Invalid ticket';
      if (booking.booking_status === 'cancelled') {
        message = 'Ticket has been cancelled';
      } else if (booking.event_status !== 'active') {
        message = 'Event is not active';
      } else if (new Date(booking.event_date) <= new Date()) {
        message = 'Event has already passed';
      }

      return res.json({
        valid: false,
        message
      });
    }

    // Check scan history (if table exists)
    let scanHistory = [];
    let scanCount = 0;
    try {
      const scanResult = await query(
        `SELECT scan_count, first_scan_at, last_scan_at, scanned_by 
         FROM ticket_scans 
         WHERE booking_id = $1`,
        [booking.id]
      );
      
      if (scanResult.rows.length > 0) {
        const scan = scanResult.rows[0];
        scanCount = scan.scan_count;
        scanHistory = [{
          firstScan: scan.first_scan_at,
          lastScan: scan.last_scan_at,
          scannedBy: scan.scanned_by,
          totalScans: scan.scan_count
        }];
      }
    } catch (scanError) {
      // If ticket_scans table doesn't exist, continue without scan tracking
      console.log('Scan tracking not available (table may not exist)');
    }

    res.json({
      valid: true,
      message: 'Valid ticket',
      scanInfo: {
        hasBeenScanned: scanCount > 0,
        scanCount: scanCount,
        scanHistory: scanHistory
      },
      booking: {
        reference: booking.booking_reference,
        eventTitle: booking.event_title,
        quantity: booking.quantity,
        totalAmount: booking.total_amount,
        status: booking.booking_status,
        eventDate: booking.event_date,
        venue: booking.venue_name,
        holder: {
          name: `${booking.first_name} ${booking.last_name}`,
          email: booking.email
        }
      }
    });
  } catch (error) {
    console.error('Validate ticket error:', error);
    res.status(500).json({
      valid: false,
      message: 'Validation failed'
    });
  }
});

// Mark ticket as scanned (for entry tracking)
router.post('/scan/:reference', async (req, res) => {
  const client = await require('../config/database').getClient();
  
  try {
    await client.query('BEGIN');
    
    const { reference } = req.params;
    const { scannedBy, location } = req.body; // Optional: who scanned it and where

    // Get booking details
    const bookingResult = await client.query(
      `SELECT 
        b.id, b.booking_reference, b.quantity, b.booking_status,
        e.title as event_title, e.event_date, e.status as event_status
      FROM bookings b
      JOIN events e ON b.event_id = e.id
      WHERE b.booking_reference = $1`,
      [reference.toUpperCase()]
    );

    if (bookingResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    const booking = bookingResult.rows[0];

    // Validate ticket is still valid
    const isValid = booking.booking_status === 'confirmed' && 
                   booking.event_status === 'active' &&
                   new Date(booking.event_date) > new Date();

    if (!isValid) {
      await client.query('ROLLBACK');
      return res.status(400).json({
        success: false,
        message: 'Ticket is not valid for entry'
      });
    }

    // Try to update or insert scan record
    try {
      // Check if scan record exists
      const existingScan = await client.query(
        'SELECT scan_count FROM ticket_scans WHERE booking_id = $1',
        [booking.id]
      );

      if (existingScan.rows.length > 0) {
        // Update existing scan record
        await client.query(
          `UPDATE ticket_scans 
           SET scan_count = scan_count + 1, 
               last_scan_at = CURRENT_TIMESTAMP,
               scanned_by = $2,
               scan_location = $3
           WHERE booking_id = $1`,
          [booking.id, scannedBy || 'Unknown', location || 'Entry Gate']
        );
      } else {
        // Create new scan record
        await client.query(
          `INSERT INTO ticket_scans (booking_id, scan_count, first_scan_at, last_scan_at, scanned_by, scan_location)
           VALUES ($1, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, $2, $3)`,
          [booking.id, scannedBy || 'Unknown', location || 'Entry Gate']
        );
      }

      await client.query('COMMIT');

      // Get updated scan info
      const scanResult = await query(
        'SELECT scan_count, first_scan_at, last_scan_at FROM ticket_scans WHERE booking_id = $1',
        [booking.id]
      );

      const scanInfo = scanResult.rows[0];

      res.json({
        success: true,
        message: scanInfo.scan_count === 1 ? 'First scan - Entry allowed' : `Ticket scanned ${scanInfo.scan_count} times`,
        scanInfo: {
          scanCount: scanInfo.scan_count,
          firstScan: scanInfo.first_scan_at,
          lastScan: scanInfo.last_scan_at,
          isFirstScan: scanInfo.scan_count === 1
        },
        booking: {
          reference: booking.booking_reference,
          eventTitle: booking.event_title,
          quantity: booking.quantity
        }
      });

    } catch (scanTableError) {
      // If ticket_scans table doesn't exist, just return success without tracking
      await client.query('ROLLBACK');
      
      res.json({
        success: true,
        message: 'Ticket validated - Entry allowed (scan tracking not available)',
        scanInfo: {
          scanCount: 0,
          trackingAvailable: false
        },
        booking: {
          reference: booking.booking_reference,
          eventTitle: booking.event_title,
          quantity: booking.quantity
        }
      });
    }

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Scan ticket error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to process scan'
    });
  } finally {
    client.release();
  }
});

// Validate ticket endpoint
router.post('/validate-ticket', async (req, res) => {
  const { bookingReference } = req.body;
  
  if (!bookingReference) {
    return res.status(400).json({
      success: false,
      message: 'Booking reference is required'
    });
  }

  try {
    // Get booking details with event and venue info
    const bookingResult = await query(
      `SELECT b.id, b.booking_reference, b.user_id, b.quantity, b.total_amount, 
              b.booking_status, b.payment_status, b.created_at,
              e.id as event_id, e.title as event_title, e.event_date, e.status as event_status,
              v.name as venue_name, v.address as venue_address,
              u.first_name, u.last_name, u.email
       FROM bookings b
       JOIN events e ON b.event_id = e.id
       LEFT JOIN venues v ON e.venue_id = v.id
       LEFT JOIN users u ON b.user_id = u.id
       WHERE b.booking_reference = $1`,
      [bookingReference]
    );

    if (bookingResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Invalid booking reference'
      });
    }

    const booking = bookingResult.rows[0];

    // Check booking status
    if (booking.booking_status !== 'confirmed') {
      return res.status(400).json({
        success: false,
        message: `Booking is ${booking.booking_status}`
      });
    }

    // Check payment status
    if (booking.payment_status !== 'completed') {
      return res.status(400).json({
        success: false,
        message: `Payment is ${booking.payment_status}`
      });
    }

    // Check if event is active
    if (booking.event_status !== 'active') {
      return res.status(400).json({
        success: false,
        message: `Event is ${booking.event_status}`
      });
    }

    // Get scan history if available
    let scanInfo = null;
    try {
      const scanResult = await query(
        `SELECT scan_count, first_scan_at, last_scan_at, scanned_by 
         FROM ticket_scans 
         WHERE booking_id = $1`,
        [booking.id]
      );
      
      if (scanResult.rows.length > 0) {
        scanInfo = scanResult.rows[0];
      }
    } catch (scanError) {
      // If ticket_scans table doesn't exist, continue without scan tracking
      console.log('Scan tracking not available (table may not exist)');
    }

    res.json({
      success: true,
      message: 'Ticket is valid',
      booking: {
        id: booking.id,
        booking_reference: booking.booking_reference,
        quantity: booking.quantity,
        total_amount: booking.total_amount,
        event_title: booking.event_title,
        event_date: booking.event_date,
        venue_name: booking.venue_name,
        venue_address: booking.venue_address,
        customer_name: `${booking.first_name} ${booking.last_name}`,
        customer_email: booking.email,
        scanInfo: scanInfo
      }
    });

  } catch (error) {
    console.error('Validate ticket error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to validate ticket'
    });
  }
});

// Scan ticket endpoint for external scanners (alternative endpoint)
router.post('/scan-ticket', async (req, res) => {
  const { bookingReference, scannedBy, location } = req.body;
  
  if (!bookingReference) {
    return res.status(400).json({
      success: false,
      message: 'Booking reference is required'
    });
  }

  const client = await require('../config/database').getClient();
  
  try {
    await client.query('BEGIN');

    // Get booking details
    const bookingResult = await client.query(
      `SELECT b.id, b.booking_reference, b.user_id, b.quantity, b.booking_status,
              e.id as event_id, e.title as event_title, e.event_date, e.status as event_status
       FROM bookings b
       JOIN events e ON b.event_id = e.id
       WHERE b.booking_reference = $1`,
      [bookingReference]
    );

    if (bookingResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    const booking = bookingResult.rows[0];

    // Check if booking is valid
    if (booking.booking_status !== 'confirmed') {
      await client.query('ROLLBACK');
      return res.status(400).json({
        success: false,
        message: `Booking is ${booking.booking_status}`
      });
    }

    // Check if event is active
    if (booking.event_status !== 'active') {
      await client.query('ROLLBACK');
      return res.status(400).json({
        success: false,
        message: `Event is ${booking.event_status}`
      });
    }

    try {
      // Check if scan record exists
      const existingScan = await client.query(
        'SELECT scan_count FROM ticket_scans WHERE booking_id = $1',
        [booking.id]
      );

      if (existingScan.rows.length > 0) {
        // Update existing scan record
        await client.query(
          `UPDATE ticket_scans 
           SET scan_count = scan_count + 1, 
               last_scan_at = CURRENT_TIMESTAMP,
               scanned_by = $2,
               scan_location = $3
           WHERE booking_id = $1`,
          [booking.id, scannedBy || 'External Scanner', location || 'QR Code Link']
        );
      } else {
        // Create new scan record
        await client.query(
          `INSERT INTO ticket_scans (booking_id, scan_count, first_scan_at, last_scan_at, scanned_by, scan_location)
           VALUES ($1, 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP, $2, $3)`,
          [booking.id, scannedBy || 'External Scanner', location || 'QR Code Link']
        );
      }

      // Get updated scan info
      const scanResult = await query(
        'SELECT scan_count, first_scan_at, last_scan_at FROM ticket_scans WHERE booking_id = $1',
        [booking.id]
      );

      const scanInfo = scanResult.rows[0];
      await client.query('COMMIT');

      res.json({
        success: true,
        message: `Scan recorded successfully! Total scans: ${scanInfo.scan_count}`,
        scanInfo: {
          scanCount: scanInfo.scan_count,
          firstScan: scanInfo.first_scan_at,
          lastScan: scanInfo.last_scan_at,
          isFirstScan: scanInfo.scan_count === 1
        },
        booking: {
          reference: booking.booking_reference,
          eventTitle: booking.event_title,
          quantity: booking.quantity
        }
      });

    } catch (scanTableError) {
      // If ticket_scans table doesn't exist, just return success without tracking
      await client.query('ROLLBACK');
      
      res.json({
        success: true,
        message: 'Ticket validated - Entry allowed (scan tracking not available)',
        scanInfo: {
          scanCount: 0,
          trackingAvailable: false
        },
        booking: {
          reference: booking.booking_reference,
          eventTitle: booking.event_title,
          quantity: booking.quantity
        }
      });
    }

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Scan ticket error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to process scan'
    });
  } finally {
    client.release();
  }
});

module.exports = router;