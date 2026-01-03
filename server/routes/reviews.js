const express = require('express');
const { query } = require('../config/database');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const { validateId, validateEventId, validatePagination } = require('../middleware/validation');

const router = express.Router();

// Create review (only for users who attended the event)
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { eventId, rating, comment, photos } = req.body;
    const userId = req.user.id;

    // Validate rating
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5' });
    }

    // Check if user has a confirmed booking for this event
    const bookingResult = await query(
      `SELECT b.id FROM bookings b 
       JOIN events e ON b.event_id = e.id 
       WHERE b.user_id = $1 AND b.event_id = $2 AND b.booking_status = 'confirmed' 
       AND e.event_date < CURRENT_TIMESTAMP`,
      [userId, eventId]
    );

    if (bookingResult.rows.length === 0) {
      return res.status(403).json({ 
        message: 'You can only review events you have attended' 
      });
    }

    const bookingId = bookingResult.rows[0].id;

    // Check if user already reviewed this event
    const existingReview = await query(
      'SELECT id FROM reviews WHERE user_id = $1 AND event_id = $2',
      [userId, eventId]
    );

    if (existingReview.rows.length > 0) {
      return res.status(400).json({ message: 'You have already reviewed this event' });
    }

    // Create review
    const reviewResult = await query(
      `INSERT INTO reviews (user_id, event_id, booking_id, rating, comment, photos, is_approved) 
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
      [userId, eventId, bookingId, rating, comment, photos || [], true] // Auto-approve for now
    );

    res.status(201).json({
      message: 'Review submitted successfully',
      reviewId: reviewResult.rows[0].id
    });
  } catch (error) {
    console.error('Create review error:', error);
    res.status(500).json({ message: 'Failed to create review' });
  }
});

// Get reviews for an event
router.get('/event/:eventId', validateEventId, validatePagination, async (req, res) => {
  try {
    const eventId = req.params.eventId;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;
    const sortBy = req.query.sortBy || 'newest'; // newest, oldest, highest, lowest

    let orderClause = 'ORDER BY r.created_at DESC';
    switch (sortBy) {
      case 'oldest':
        orderClause = 'ORDER BY r.created_at ASC';
        break;
      case 'highest':
        orderClause = 'ORDER BY r.rating DESC, r.created_at DESC';
        break;
      case 'lowest':
        orderClause = 'ORDER BY r.rating ASC, r.created_at DESC';
        break;
    }

    // Get total count
    const countResult = await query(
      'SELECT COUNT(*) as total FROM reviews WHERE event_id = $1 AND is_approved = true',
      [eventId]
    );
    const totalReviews = parseInt(countResult.rows[0].total);

    // Get reviews
    const reviewsQuery = `
      SELECT 
        r.id, r.rating, r.comment, r.photos, r.created_at,
        u.first_name, u.last_name, u.profile_image
      FROM reviews r
      JOIN users u ON r.user_id = u.id
      WHERE r.event_id = $1 AND r.is_approved = true
      ${orderClause}
      LIMIT $2 OFFSET $3
    `;

    const reviewsResult = await query(reviewsQuery, [eventId, limit, offset]);

    const reviews = reviewsResult.rows.map(review => ({
      id: review.id,
      rating: review.rating,
      comment: review.comment,
      photos: review.photos || [],
      createdAt: review.created_at,
      user: {
        firstName: review.first_name,
        lastName: review.last_name,
        profileImage: review.profile_image
      }
    }));

    // Get rating statistics
    const statsResult = await query(
      `SELECT 
        AVG(rating) as average_rating,
        COUNT(*) as total_reviews,
        COUNT(CASE WHEN rating = 5 THEN 1 END) as five_star,
        COUNT(CASE WHEN rating = 4 THEN 1 END) as four_star,
        COUNT(CASE WHEN rating = 3 THEN 1 END) as three_star,
        COUNT(CASE WHEN rating = 2 THEN 1 END) as two_star,
        COUNT(CASE WHEN rating = 1 THEN 1 END) as one_star
       FROM reviews WHERE event_id = $1 AND is_approved = true`,
      [eventId]
    );

    const stats = statsResult.rows[0];

    res.json({
      reviews,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalReviews / limit),
        totalReviews,
        hasNext: page < Math.ceil(totalReviews / limit),
        hasPrev: page > 1
      },
      statistics: {
        averageRating: parseFloat(stats.average_rating) || 0,
        totalReviews: parseInt(stats.total_reviews) || 0,
        ratingDistribution: {
          5: parseInt(stats.five_star) || 0,
          4: parseInt(stats.four_star) || 0,
          3: parseInt(stats.three_star) || 0,
          2: parseInt(stats.two_star) || 0,
          1: parseInt(stats.one_star) || 0
        }
      }
    });
  } catch (error) {
    console.error('Get event reviews error:', error);
    res.status(500).json({ message: 'Failed to fetch reviews' });
  }
});

// Get user's reviews
router.get('/my-reviews', authenticateToken, validatePagination, async (req, res) => {
  try {
    const userId = req.user.id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    // Get total count
    const countResult = await query(
      'SELECT COUNT(*) as total FROM reviews WHERE user_id = $1',
      [userId]
    );
    const totalReviews = parseInt(countResult.rows[0].total);

    // Get reviews
    const reviewsQuery = `
      SELECT 
        r.id, r.rating, r.comment, r.photos, r.created_at, r.is_approved,
        e.id as event_id, e.title as event_title, e.image_url as event_image
      FROM reviews r
      JOIN events e ON r.event_id = e.id
      WHERE r.user_id = $1
      ORDER BY r.created_at DESC
      LIMIT $2 OFFSET $3
    `;

    const reviewsResult = await query(reviewsQuery, [userId, limit, offset]);

    const reviews = reviewsResult.rows.map(review => ({
      id: review.id,
      rating: review.rating,
      comment: review.comment,
      photos: review.photos || [],
      createdAt: review.created_at,
      isApproved: review.is_approved,
      event: {
        id: review.event_id,
        title: review.event_title,
        imageUrl: review.event_image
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
    res.status(500).json({ message: 'Failed to fetch user reviews' });
  }
});

// Update review
router.put('/:id', authenticateToken, validateId, async (req, res) => {
  try {
    const reviewId = req.params.id;
    const userId = req.user.id;
    const { rating, comment, photos } = req.body;

    // Validate rating
    if (rating && (rating < 1 || rating > 5)) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5' });
    }

    // Check if review exists and belongs to user
    const existingReview = await query(
      'SELECT id FROM reviews WHERE id = $1 AND user_id = $2',
      [reviewId, userId]
    );

    if (existingReview.rows.length === 0) {
      return res.status(404).json({ message: 'Review not found or not authorized' });
    }

    // Update review
    await query(
      `UPDATE reviews SET 
        rating = COALESCE($1, rating),
        comment = COALESCE($2, comment),
        photos = COALESCE($3, photos),
        updated_at = CURRENT_TIMESTAMP
       WHERE id = $4`,
      [rating, comment, photos, reviewId]
    );

    res.json({ message: 'Review updated successfully' });
  } catch (error) {
    console.error('Update review error:', error);
    res.status(500).json({ message: 'Failed to update review' });
  }
});

// Delete review
router.delete('/:id', authenticateToken, validateId, async (req, res) => {
  try {
    const reviewId = req.params.id;
    const userId = req.user.id;

    // Check if review exists and belongs to user (or user is admin)
    const existingReview = await query(
      'SELECT id FROM reviews WHERE id = $1 AND (user_id = $2 OR $3 = \'admin\')',
      [reviewId, userId, req.user.role]
    );

    if (existingReview.rows.length === 0) {
      return res.status(404).json({ message: 'Review not found or not authorized' });
    }

    // Delete review
    await query('DELETE FROM reviews WHERE id = $1', [reviewId]);

    res.json({ message: 'Review deleted successfully' });
  } catch (error) {
    console.error('Delete review error:', error);
    res.status(500).json({ message: 'Failed to delete review' });
  }
});

// Admin: Get all reviews for moderation
router.get('/admin/all', authenticateToken, requireAdmin, validatePagination, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;
    const status = req.query.status; // approved, pending, all

    let whereClause = '';
    let queryParams = [];

    if (status === 'approved') {
      whereClause = 'WHERE r.is_approved = true';
    } else if (status === 'pending') {
      whereClause = 'WHERE r.is_approved = false';
    }

    // Get total count
    const countQuery = `SELECT COUNT(*) as total FROM reviews r ${whereClause}`;
    const countResult = await query(countQuery, queryParams);
    const totalReviews = parseInt(countResult.rows[0].total);

    // Get reviews
    const reviewsQuery = `
      SELECT 
        r.id, r.rating, r.comment, r.photos, r.created_at, r.is_approved,
        u.first_name, u.last_name, u.email,
        e.title as event_title
      FROM reviews r
      JOIN users u ON r.user_id = u.id
      JOIN events e ON r.event_id = e.id
      ${whereClause}
      ORDER BY r.created_at DESC
      LIMIT $${queryParams.length + 1} OFFSET $${queryParams.length + 2}
    `;

    queryParams.push(limit, offset);
    const reviewsResult = await query(reviewsQuery, queryParams);

    const reviews = reviewsResult.rows.map(review => ({
      id: review.id,
      rating: review.rating,
      comment: review.comment,
      photos: review.photos || [],
      createdAt: review.created_at,
      isApproved: review.is_approved,
      user: {
        firstName: review.first_name,
        lastName: review.last_name,
        email: review.email
      },
      eventTitle: review.event_title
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
    console.error('Get admin reviews error:', error);
    res.status(500).json({ message: 'Failed to fetch reviews' });
  }
});

// Admin: Approve/reject review
router.put('/admin/:id/approve', authenticateToken, requireAdmin, validateId, async (req, res) => {
  try {
    const reviewId = req.params.id;
    const { approved } = req.body;

    await query(
      'UPDATE reviews SET is_approved = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
      [approved, reviewId]
    );

    res.json({ 
      message: `Review ${approved ? 'approved' : 'rejected'} successfully` 
    });
  } catch (error) {
    console.error('Approve review error:', error);
    res.status(500).json({ message: 'Failed to update review status' });
  }
});

// Like/Unlike review
router.post('/:id/like', authenticateToken, validateId, async (req, res) => {
  try {
    const reviewId = req.params.id;
    const userId = req.user.id;

    // Check if already liked
    const existingLike = await query(
      'SELECT id FROM review_likes WHERE review_id = $1 AND user_id = $2',
      [reviewId, userId]
    );

    if (existingLike.rows.length > 0) {
      // Unlike
      await query(
        'DELETE FROM review_likes WHERE review_id = $1 AND user_id = $2',
        [reviewId, userId]
      );
      res.json({ message: 'Review unliked', liked: false });
    } else {
      // Like
      await query(
        'INSERT INTO review_likes (review_id, user_id) VALUES ($1, $2)',
        [reviewId, userId]
      );
      res.json({ message: 'Review liked', liked: true });
    }
  } catch (error) {
    console.error('Like review error:', error);
    res.status(500).json({ message: 'Failed to like review' });
  }
});

// Report review
router.post('/:id/report', authenticateToken, validateId, async (req, res) => {
  try {
    const reviewId = req.params.id;
    const userId = req.user.id;
    const { reason } = req.body;

    // Check if already reported
    const existingReport = await query(
      'SELECT id FROM review_reports WHERE review_id = $1 AND user_id = $2',
      [reviewId, userId]
    );

    if (existingReport.rows.length > 0) {
      return res.status(400).json({ message: 'Review already reported' });
    }

    await query(
      'INSERT INTO review_reports (review_id, user_id, reason) VALUES ($1, $2, $3)',
      [reviewId, userId, reason || 'Inappropriate content']
    );

    res.json({ message: 'Review reported successfully' });
  } catch (error) {
    console.error('Report review error:', error);
    res.status(500).json({ message: 'Failed to report review' });
  }
});

module.exports = router;