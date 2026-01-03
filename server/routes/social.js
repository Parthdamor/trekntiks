const express = require('express');
const { query } = require('../config/database');
const { authenticateToken } = require('../middleware/auth');
const { validateId, validateEventId, validateOrganizerId, validatePagination } = require('../middleware/validation');

const router = express.Router();

// Add event to wishlist
router.post('/wishlist/:eventId', authenticateToken, validateEventId, async (req, res) => {
  try {
    const eventId = req.params.eventId;
    const userId = req.user.id;

    console.log('🔍 Add to wishlist request:', { eventId, userId });

    // Check if event exists
    const eventResult = await query(
      'SELECT id FROM events WHERE id = $1 AND status = $2',
      [eventId, 'active']
    );

    console.log('📊 Event check result:', eventResult.rows);

    if (eventResult.rows.length === 0) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Check if already in wishlist
    const existingWishlist = await query(
      'SELECT id FROM wishlists WHERE user_id = $1 AND event_id = $2',
      [userId, eventId]
    );

    console.log('📊 Existing wishlist check:', existingWishlist.rows);

    if (existingWishlist.rows.length > 0) {
      return res.status(400).json({ message: 'Event already in wishlist' });
    }

    // Add to wishlist
    const insertResult = await query(
      'INSERT INTO wishlists (user_id, event_id) VALUES ($1, $2) RETURNING id',
      [userId, eventId]
    );

    console.log('✅ Wishlist insert result:', insertResult.rows);

    res.status(201).json({ message: 'Event added to wishlist' });
  } catch (error) {
    console.error('❌ Add to wishlist error:', error);
    console.error('❌ Error details:', error.message);
    res.status(500).json({ 
      message: 'Failed to add event to wishlist',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Remove event from wishlist
router.delete('/wishlist/:eventId', authenticateToken, validateEventId, async (req, res) => {
  try {
    const eventId = req.params.eventId;
    const userId = req.user.id;

    const result = await query(
      'DELETE FROM wishlists WHERE user_id = $1 AND event_id = $2',
      [userId, eventId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: 'Event not found in wishlist' });
    }

    res.json({ message: 'Event removed from wishlist' });
  } catch (error) {
    console.error('Remove from wishlist error:', error);
    res.status(500).json({ message: 'Failed to remove event from wishlist' });
  }
});

// Get user's wishlist
router.get('/wishlist', authenticateToken, validatePagination, async (req, res) => {
  try {
    const userId = req.user.id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const offset = (page - 1) * limit;

    // Get total count
    const countResult = await query(
      `SELECT COUNT(*) as total FROM wishlists w 
       JOIN events e ON w.event_id = e.id 
       WHERE w.user_id = $1 AND e.status = 'active'`,
      [userId]
    );
    const totalEvents = parseInt(countResult.rows[0].total);

    // Get wishlist events
    const eventsQuery = `
      SELECT 
        e.id, e.title, e.description, e.event_date, e.price, 
        e.available_tickets, e.image_url, e.is_featured,
        c.name as category_name, c.color as category_color,
        v.name as venue_name, v.city as venue_city,
        w.created_at as added_to_wishlist
      FROM wishlists w
      JOIN events e ON w.event_id = e.id
      LEFT JOIN categories c ON e.category_id = c.id
      LEFT JOIN venues v ON e.venue_id = v.id
      WHERE w.user_id = $1 AND e.status = 'active'
      ORDER BY w.created_at DESC
      LIMIT $2 OFFSET $3
    `;

    const eventsResult = await query(eventsQuery, [userId, limit, offset]);

    const events = eventsResult.rows.map(event => ({
      id: event.id,
      title: event.title,
      description: event.description,
      eventDate: event.event_date,
      price: parseFloat(event.price),
      availableTickets: event.available_tickets,
      imageUrl: event.image_url,
      isFeatured: event.is_featured,
      addedToWishlist: event.added_to_wishlist,
      category: {
        name: event.category_name,
        color: event.category_color
      },
      venue: {
        name: event.venue_name,
        city: event.venue_city
      }
    }));

    res.json({
      events,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalEvents / limit),
        totalEvents,
        hasNext: page < Math.ceil(totalEvents / limit),
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get wishlist error:', error);
    res.status(500).json({ message: 'Failed to fetch wishlist' });
  }
});

// Follow organizer
router.post('/follow/:organizerId', authenticateToken, validateOrganizerId, async (req, res) => {
  try {
    const organizerId = req.params.organizerId;
    const userId = req.user.id;

    if (userId === parseInt(organizerId)) {
      return res.status(400).json({ message: 'You cannot follow yourself' });
    }

    // Check if organizer exists
    const organizerResult = await query(
      'SELECT id FROM users WHERE id = $1 AND role IN ($2, $3)',
      [organizerId, 'organizer', 'admin']
    );

    if (organizerResult.rows.length === 0) {
      return res.status(404).json({ message: 'Organizer not found' });
    }

    // Check if already following
    const existingFollow = await query(
      'SELECT id FROM follows WHERE follower_id = $1 AND following_id = $2',
      [userId, organizerId]
    );

    if (existingFollow.rows.length > 0) {
      return res.status(400).json({ message: 'Already following this organizer' });
    }

    // Add follow
    await query(
      'INSERT INTO follows (follower_id, following_id) VALUES ($1, $2)',
      [userId, organizerId]
    );

    res.status(201).json({ message: 'Successfully followed organizer' });
  } catch (error) {
    console.error('Follow organizer error:', error);
    res.status(500).json({ message: 'Failed to follow organizer' });
  }
});

// Unfollow organizer
router.delete('/follow/:organizerId', authenticateToken, validateOrganizerId, async (req, res) => {
  try {
    const organizerId = req.params.organizerId;
    const userId = req.user.id;

    const result = await query(
      'DELETE FROM follows WHERE follower_id = $1 AND following_id = $2',
      [userId, organizerId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: 'Not following this organizer' });
    }

    res.json({ message: 'Successfully unfollowed organizer' });
  } catch (error) {
    console.error('Unfollow organizer error:', error);
    res.status(500).json({ message: 'Failed to unfollow organizer' });
  }
});

// Get user's following list
router.get('/following', authenticateToken, validatePagination, async (req, res) => {
  try {
    const userId = req.user.id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;

    // Get total count
    const countResult = await query(
      'SELECT COUNT(*) as total FROM follows WHERE follower_id = $1',
      [userId]
    );
    const totalFollowing = parseInt(countResult.rows[0].total);

    // Get following list with organizer details
    const followingQuery = `
      SELECT 
        u.id, u.first_name, u.last_name, u.email, u.profile_image,
        f.created_at as followed_at,
        COUNT(e.id) as events_count,
        COUNT(DISTINCT fo.follower_id) as followers_count
      FROM follows f
      JOIN users u ON f.following_id = u.id
      LEFT JOIN events e ON u.id = e.organizer_id AND e.status = 'active'
      LEFT JOIN follows fo ON u.id = fo.following_id
      WHERE f.follower_id = $1
      GROUP BY u.id, u.first_name, u.last_name, u.email, u.profile_image, f.created_at
      ORDER BY f.created_at DESC
      LIMIT $2 OFFSET $3
    `;

    const followingResult = await query(followingQuery, [userId, limit, offset]);

    const following = followingResult.rows.map(organizer => ({
      id: organizer.id,
      firstName: organizer.first_name,
      lastName: organizer.last_name,
      email: organizer.email,
      profileImage: organizer.profile_image,
      followedAt: organizer.followed_at,
      statistics: {
        eventsCount: parseInt(organizer.events_count),
        followersCount: parseInt(organizer.followers_count)
      }
    }));

    res.json({
      following,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalFollowing / limit),
        totalFollowing,
        hasNext: page < Math.ceil(totalFollowing / limit),
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get following error:', error);
    res.status(500).json({ message: 'Failed to fetch following list' });
  }
});

// Get organizer's followers
router.get('/followers/:organizerId', validateOrganizerId, validatePagination, async (req, res) => {
  try {
    const organizerId = req.params.organizerId;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;

    // Get total count
    const countResult = await query(
      'SELECT COUNT(*) as total FROM follows WHERE following_id = $1',
      [organizerId]
    );
    const totalFollowers = parseInt(countResult.rows[0].total);

    // Get followers list
    const followersQuery = `
      SELECT 
        u.id, u.first_name, u.last_name, u.profile_image,
        f.created_at as followed_at
      FROM follows f
      JOIN users u ON f.follower_id = u.id
      WHERE f.following_id = $1
      ORDER BY f.created_at DESC
      LIMIT $2 OFFSET $3
    `;

    const followersResult = await query(followersQuery, [organizerId, limit, offset]);

    const followers = followersResult.rows.map(follower => ({
      id: follower.id,
      firstName: follower.first_name,
      lastName: follower.last_name,
      profileImage: follower.profile_image,
      followedAt: follower.followed_at
    }));

    res.json({
      followers,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalFollowers / limit),
        totalFollowers,
        hasNext: page < Math.ceil(totalFollowers / limit),
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get followers error:', error);
    res.status(500).json({ message: 'Failed to fetch followers list' });
  }
});

// Check if user is following organizer and event is in wishlist
router.get('/status/:eventId', authenticateToken, validateEventId, async (req, res) => {
  try {
    const eventId = req.params.eventId;
    const userId = req.user.id;

    // Get event organizer
    const eventResult = await query(
      'SELECT organizer_id FROM events WHERE id = $1',
      [eventId]
    );

    if (eventResult.rows.length === 0) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const organizerId = eventResult.rows[0].organizer_id;

    // Check wishlist status
    const wishlistResult = await query(
      'SELECT id FROM wishlists WHERE user_id = $1 AND event_id = $2',
      [userId, eventId]
    );

    // Check follow status
    const followResult = await query(
      'SELECT id FROM follows WHERE follower_id = $1 AND following_id = $2',
      [userId, organizerId]
    );

    res.json({
      isInWishlist: wishlistResult.rows.length > 0,
      isFollowingOrganizer: followResult.rows.length > 0,
      organizerId: organizerId
    });
  } catch (error) {
    console.error('Get social status error:', error);
    res.status(500).json({ message: 'Failed to fetch social status' });
  }
});

// Generate event share link
router.post('/share/:eventId', validateEventId, async (req, res) => {
  try {
    const eventId = req.params.eventId;
    const { platform } = req.body; // facebook, twitter, whatsapp, email, copy

    // Get event details
    const eventResult = await query(
      `SELECT e.title, e.description, e.event_date, e.image_url, v.name as venue_name
       FROM events e
       LEFT JOIN venues v ON e.venue_id = v.id
       WHERE e.id = $1 AND e.status = 'active'`,
      [eventId]
    );

    if (eventResult.rows.length === 0) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const event = eventResult.rows[0];
    const eventUrl = `${process.env.CLIENT_URL}/events/${eventId}`;
    const eventDate = new Date(event.event_date).toLocaleDateString();

    const shareText = `🎉 Check out "${event.title}" on ${eventDate} at ${event.venue_name}! Book your tickets now on EventHub.`;

    const shareUrls = {
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(eventUrl)}&quote=${encodeURIComponent(shareText)}`,
      twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(eventUrl)}`,
      whatsapp: `https://wa.me/?text=${encodeURIComponent(shareText + ' ' + eventUrl)}`,
      email: `mailto:?subject=${encodeURIComponent(`Event: ${event.title}`)}&body=${encodeURIComponent(shareText + '\n\n' + eventUrl)}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(eventUrl)}`
    };

    // Record share analytics (optional)
    if (req.user) {
      await query(
        'INSERT INTO event_shares (event_id, user_id, platform) VALUES ($1, $2, $3)',
        [eventId, req.user.id, platform]
      ).catch(() => {}); // Ignore errors for analytics
    }

    res.json({
      shareUrl: shareUrls[platform] || eventUrl,
      shareText: shareText,
      eventUrl: eventUrl
    });
  } catch (error) {
    console.error('Generate share link error:', error);
    res.status(500).json({ message: 'Failed to generate share link' });
  }
});

module.exports = router;