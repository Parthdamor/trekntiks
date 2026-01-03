const express = require('express');
const { query } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');
const { validateReview, validateId, validatePagination } = require('../middleware/validation');

const router = express.Router();

// Get user notifications
router.get('/notifications', authenticateToken, validatePagination, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;
    const unreadOnly = req.query.unread === 'true';

    let whereClause = 'WHERE user_id = $1';
    let queryParams = [req.user.id];

    if (unreadOnly) {
      whereClause += ' AND is_read = false';
    }

    // Get total count
    const countQuery = `SELECT COUNT(*) as total FROM notifications ${whereClause}`;
    const countResult = await query(countQuery, queryParams);
    const totalNotifications = parseInt(countResult.rows[0].total);

    // Get notifications
    const notificationsQuery = `
      SELECT id, title, message, type, is_read, related_id, related_type, created_at
      FROM notifications
      ${whereClause}
      ORDER BY created_at DESC
      LIMIT $${queryParams.length + 1} OFFSET $${queryParams.length + 2}
    `;

    queryParams.push(limit, offset);
    const notificationsResult = await query(notificationsQuery, queryParams);

    const notifications = notificationsResult.rows.map(notification => ({
      id: notification.id,
      title: notification.title,
      message: notification.message,
      type: notification.type,
      isRead: notification.is_read,
      relatedId: notification.related_id,
      relatedType: notification.related_type,
      createdAt: notification.created_at
    }));

    res.json({
      notifications,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalNotifications / limit),
        totalNotifications,
        hasNext: page < Math.ceil(totalNotifications / limit),
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({ message: 'Failed to fetch notifications' });
  }
});

// Mark notification as read
router.put('/notifications/:id/read', authenticateToken, validateId, async (req, res) => {
  try {
    const notificationId = req.params.id;

    const result = await query(
      'UPDATE notifications SET is_read = true WHERE id = $1 AND user_id = $2 RETURNING id',
      [notificationId, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    res.json({ message: 'Notification marked as read' });
  } catch (error) {
    console.error('Mark notification read error:', error);
    res.status(500).json({ message: 'Failed to mark notification as read' });
  }
});

// Mark all notifications as read
router.put('/notifications/read-all', authenticateToken, async (req, res) => {
  try {
    await query(
      'UPDATE notifications SET is_read = true WHERE user_id = $1 AND is_read = false',
      [req.user.id]
    );

    res.json({ message: 'All notifications marked as read' });
  } catch (error) {
    console.error('Mark all notifications read error:', error);
    res.status(500).json({ message: 'Failed to mark all notifications as read' });
  }
});

// Get unread notification count
router.get('/notifications/unread-count', authenticateToken, async (req, res) => {
  try {
    const result = await query(
      'SELECT COUNT(*) as count FROM notifications WHERE user_id = $1 AND is_read = false',
      [req.user.id]
    );

    const unreadCount = parseInt(result.rows[0].count);

    res.json({ unreadCount });
  } catch (error) {
    console.error('Get unread count error:', error);
    res.status(500).json({ message: 'Failed to fetch unread count' });
  }
});

// Create review for event
router.post('/reviews', authenticateToken, validateReview, async (req, res) => {
  try {
    const { eventId, bookingId, rating, comment } = req.body;

    // Verify user has a confirmed booking for this event
    const bookingResult = await query(
      'SELECT id FROM bookings WHERE id = $1 AND user_id = $2 AND event_id = $3 AND booking_status = $4',
      [bookingId, req.user.id, eventId, 'confirmed']
    );

    if (bookingResult.rows.length === 0) {
      return res.status(400).json({ message: 'You can only review events you have booked' });
    }

    // Check if user already reviewed this event
    const existingReview = await query(
      'SELECT id FROM reviews WHERE user_id = $1 AND event_id = $2',
      [req.user.id, eventId]
    );

    if (existingReview.rows.length > 0) {
      return res.status(400).json({ message: 'You have already reviewed this event' });
    }

    // Check if event has already happened
    const eventResult = await query(
      'SELECT event_date FROM events WHERE id = $1',
      [eventId]
    );

    if (eventResult.rows.length === 0) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const eventDate = new Date(eventResult.rows[0].event_date);
    if (eventDate > new Date()) {
      return res.status(400).json({ message: 'You can only review events that have already occurred' });
    }

    // Create review
    const result = await query(
      'INSERT INTO reviews (user_id, event_id, booking_id, rating, comment) VALUES ($1, $2, $3, $4, $5) RETURNING id',
      [req.user.id, eventId, bookingId, rating, comment]
    );

    const reviewId = result.rows[0].id;

    res.status(201).json({
      message: 'Review submitted successfully',
      reviewId
    });
  } catch (error) {
    console.error('Create review error:', error);
    res.status(500).json({ message: 'Failed to create review' });
  }
});

// Get user's reviews
router.get('/reviews', authenticateToken, validatePagination, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    // Get total count
    const countQuery = 'SELECT COUNT(*) as total FROM reviews WHERE user_id = $1';
    const countResult = await query(countQuery, [req.user.id]);
    const totalReviews = parseInt(countResult.rows[0].total);

    // Get reviews
    const reviewsQuery = `
      SELECT r.id, r.rating, r.comment, r.is_approved, r.created_at,
             e.id as event_id, e.title as event_title, e.image_url
      FROM reviews r
      JOIN events e ON r.event_id = e.id
      WHERE r.user_id = $1
      ORDER BY r.created_at DESC
      LIMIT $2 OFFSET $3
    `;

    const reviewsResult = await query(reviewsQuery, [req.user.id, limit, offset]);

    const reviews = reviewsResult.rows.map(review => ({
      id: review.id,
      rating: review.rating,
      comment: review.comment,
      isApproved: review.is_approved,
      createdAt: review.created_at,
      event: {
        id: review.event_id,
        title: review.event_title,
        imageUrl: review.image_url
      }
    }));

    res.json({
      reviews,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalReviews / limit),
        totalReviews,
        hasNext: page < Math.ceil(totalReviews / limit),
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get user reviews error:', error);
    res.status(500).json({ message: 'Failed to fetch reviews' });
  }
});

// Update review
router.put('/reviews/:id', authenticateToken, validateId, validateReview, async (req, res) => {
  try {
    const reviewId = req.params.id;
    const { rating, comment } = req.body;

    // Check if review exists and belongs to user
    const existingReview = await query(
      'SELECT id FROM reviews WHERE id = $1 AND user_id = $2',
      [reviewId, req.user.id]
    );

    if (existingReview.rows.length === 0) {
      return res.status(404).json({ message: 'Review not found' });
    }

    // Update review (will need admin approval again)
    await query(
      'UPDATE reviews SET rating = $1, comment = $2, is_approved = false WHERE id = $3',
      [rating, comment, reviewId]
    );

    res.json({ message: 'Review updated successfully' });
  } catch (error) {
    console.error('Update review error:', error);
    res.status(500).json({ message: 'Failed to update review' });
  }
});

// Delete review
router.delete('/reviews/:id', authenticateToken, validateId, async (req, res) => {
  try {
    const reviewId = req.params.id;

    // Check if review exists and belongs to user
    const result = await query(
      'DELETE FROM reviews WHERE id = $1 AND user_id = $2 RETURNING id',
      [reviewId, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Review not found' });
    }

    res.json({ message: 'Review deleted successfully' });
  } catch (error) {
    console.error('Delete review error:', error);
    res.status(500).json({ message: 'Failed to delete review' });
  }
});

// Get user profile
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    const result = await query(
      `SELECT id, first_name, last_name, email, phone, address, bio, date_of_birth, 
              profile_picture, role, created_at, updated_at
       FROM users WHERE id = $1`,
      [req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    const user = result.rows[0];
    const userProfile = {
      id: user.id,
      firstName: user.first_name,
      lastName: user.last_name,
      email: user.email,
      phone: user.phone,
      address: user.address,
      bio: user.bio,
      dateOfBirth: user.date_of_birth,
      profilePicture: user.profile_picture,
      role: user.role,
      createdAt: user.created_at,
      updatedAt: user.updated_at
    };

    res.json(userProfile);
  } catch (error) {
    console.error('Get user profile error:', error);
    res.status(500).json({ message: 'Failed to fetch user profile' });
  }
});

// Update user profile
router.put('/profile', authenticateToken, async (req, res) => {
  try {
    console.log('👤 Updating user profile for user ID:', req.user.id);
    console.log('👤 Profile update data:', JSON.stringify(req.body, null, 2));
    
    const { 
      firstName, 
      lastName, 
      phone, 
      address, 
      bio, 
      dateOfBirth, 
      profilePicture 
    } = req.body;

    // First, check what columns exist in the users table
    const columnCheck = await query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'users' AND table_schema = 'public'
    `);
    
    const existingColumns = columnCheck.rows.map(row => row.column_name);
    console.log('📊 Existing columns in users table:', existingColumns);

    // Build dynamic update query based on existing columns
    let updateFields = ['first_name = $1', 'last_name = $2'];
    let selectFields = ['id', 'first_name', 'last_name', 'email', 'role', 'created_at'];
    let values = [firstName, lastName];
    let paramCount = 2;

    // Add optional fields if columns exist
    if (existingColumns.includes('phone')) {
      paramCount++;
      updateFields.push(`phone = $${paramCount}`);
      selectFields.push('phone');
      values.push(phone);
    }

    if (existingColumns.includes('address')) {
      paramCount++;
      updateFields.push(`address = $${paramCount}`);
      selectFields.push('address');
      values.push(address);
    }

    if (existingColumns.includes('bio')) {
      paramCount++;
      updateFields.push(`bio = $${paramCount}`);
      selectFields.push('bio');
      values.push(bio);
    }

    if (existingColumns.includes('date_of_birth')) {
      paramCount++;
      updateFields.push(`date_of_birth = $${paramCount}`);
      selectFields.push('date_of_birth');
      values.push(dateOfBirth);
    }

    if (existingColumns.includes('profile_picture')) {
      paramCount++;
      updateFields.push(`profile_picture = $${paramCount}`);
      selectFields.push('profile_picture');
      values.push(profilePicture);
    }

    if (existingColumns.includes('updated_at')) {
      updateFields.push('updated_at = CURRENT_TIMESTAMP');
      selectFields.push('updated_at');
    }

    // Add user ID as the last parameter
    paramCount++;
    values.push(req.user.id);

    const updateQuery = `
      UPDATE users 
      SET ${updateFields.join(', ')}
      WHERE id = $${paramCount}
      RETURNING ${selectFields.join(', ')}
    `;

    console.log('📊 Update query:', updateQuery);
    console.log('📊 Values:', values);

    const result = await query(updateQuery, values);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    const user = result.rows[0];
    const updatedProfile = {
      id: user.id,
      firstName: user.first_name,
      lastName: user.last_name,
      email: user.email,
      phone: user.phone || null,
      address: user.address || null,
      bio: user.bio || null,
      dateOfBirth: user.date_of_birth || null,
      profilePicture: user.profile_picture || null,
      role: user.role,
      createdAt: user.created_at,
      updatedAt: user.updated_at || user.created_at
    };

    console.log('✅ Profile updated successfully for user:', updatedProfile.firstName, updatedProfile.lastName);

    res.json({
      message: 'Profile updated successfully',
      user: updatedProfile
    });
  } catch (error) {
    console.error('Update user profile error:', error);
    res.status(500).json({ message: 'Failed to update user profile' });
  }
});

// Get user statistics
router.get('/stats', authenticateToken, async (req, res) => {
  try {
    const stats = await Promise.all([
      // Total bookings
      query('SELECT COUNT(*) as count FROM bookings WHERE user_id = $1', [req.user.id]),
      // Total spent
      query('SELECT COALESCE(SUM(total_amount), 0) as total FROM bookings WHERE user_id = $1 AND payment_status = $2', [req.user.id, 'completed']),
      // Upcoming events
      query(`
        SELECT COUNT(*) as count 
        FROM bookings b 
        JOIN events e ON b.event_id = e.id 
        WHERE b.user_id = $1 AND b.booking_status = $2 AND e.event_date > CURRENT_TIMESTAMP
      `, [req.user.id, 'confirmed']),
      // Reviews written
      query('SELECT COUNT(*) as count FROM reviews WHERE user_id = $1', [req.user.id]),
      // Favorite categories
      query(`
        SELECT c.name, COUNT(*) as booking_count
        FROM bookings b
        JOIN events e ON b.event_id = e.id
        JOIN categories c ON e.category_id = c.id
        WHERE b.user_id = $1 AND b.booking_status = 'confirmed'
        GROUP BY c.name
        ORDER BY booking_count DESC
        LIMIT 3
      `, [req.user.id])
    ]);

    const userStats = {
      totalBookings: parseInt(stats[0].rows[0].count),
      totalSpent: parseFloat(stats[1].rows[0].total),
      upcomingEvents: parseInt(stats[2].rows[0].count),
      reviewsWritten: parseInt(stats[3].rows[0].count),
      favoriteCategories: stats[4].rows.map(row => ({
        name: row.name,
        bookingCount: parseInt(row.booking_count)
      }))
    };

    res.json(userStats);
  } catch (error) {
    console.error('Get user stats error:', error);
    res.status(500).json({ message: 'Failed to fetch user statistics' });
  }
});

module.exports = router;