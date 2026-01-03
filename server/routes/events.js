const express = require('express');
const { query } = require('../config/database');
const { authenticateToken, requireAdminOrOrganizer, optionalAuth } = require('../middleware/auth');
const { validateEvent, validateId, validatePagination } = require('../middleware/validation');

const router = express.Router();

// Helper function to get sort clause
const getSortClause = (sortBy) => {
  switch (sortBy) {
    case 'price_low':
      return 'e.price ASC, e.is_featured DESC';
    case 'price_high':
      return 'e.price DESC, e.is_featured DESC';
    case 'date_newest':
      return 'e.event_date DESC, e.is_featured DESC';
    case 'date_oldest':
      return 'e.event_date ASC, e.is_featured DESC';
    case 'popularity':
      return 'wishlist_count DESC, e.is_featured DESC';
    case 'rating':
      return 'average_rating DESC, e.is_featured DESC';
    case 'alphabetical':
      return 'e.title ASC, e.is_featured DESC';
    case 'created':
      return 'e.created_at DESC, e.is_featured DESC';
    case 'date':
    default:
      return 'e.is_featured DESC, e.event_date ASC';
  }
};

// Get all events with filtering and pagination
router.get('/', validatePagination, optionalAuth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const offset = (page - 1) * limit;
    const category = req.query.category;
    const search = req.query.search;
    const featured = req.query.featured;
    const upcoming = req.query.upcoming !== 'false'; // Default to true
    const organizer = req.query.organizer; // Filter for organizer's own events
    
    // New filtering parameters
    const sortBy = req.query.sortBy || 'date';
    const minPrice = req.query.minPrice;
    const maxPrice = req.query.maxPrice;
    const startDate = req.query.startDate;
    const endDate = req.query.endDate;
    const location = req.query.location;

    console.log('🔍 Events API called with params:', {
      page, limit, offset, category, search, featured, upcoming, organizer,
      sortBy, minPrice, maxPrice, startDate, endDate, location,
      user: req.user ? { id: req.user.id, role: req.user.role } : null
    });

    let whereConditions = ['e.status = $1'];
    let queryParams = ['active'];
    let paramCount = 1;

    // Add upcoming filter
    if (upcoming) {
      paramCount++;
      whereConditions.push(`e.event_date > $${paramCount}`);
      queryParams.push(new Date());
    }

    // Add category filter
    if (category) {
      paramCount++;
      // Try exact match first, then partial match
      whereConditions.push(`(c.name = $${paramCount} OR c.name ILIKE $${paramCount + 1})`);
      queryParams.push(category, `%${category}%`);
      paramCount++; // Increment again for the second parameter
      console.log('🔍 Category filter applied:', { 
        category, 
        exactMatch: category, 
        partialMatch: `%${category}%`,
        whereCondition: `(c.name = $${paramCount - 1} OR c.name ILIKE $${paramCount})` 
      });
    }

    // Add search filter
    if (search) {
      paramCount++;
      whereConditions.push(`(e.title ILIKE $${paramCount} OR e.description ILIKE $${paramCount} OR v.name ILIKE $${paramCount})`);
      queryParams.push(`%${search}%`);
    }

    // Add featured filter
    if (featured === 'true') {
      whereConditions.push('e.is_featured = true');
    }

    // Add organizer filter (for organizer's own events)
    if (organizer === 'true' && req.user) {
      paramCount++;
      whereConditions.push(`e.organizer_id = $${paramCount}`);
      queryParams.push(req.user.id);
    }

    // Add price range filter
    if (minPrice && !isNaN(parseFloat(minPrice))) {
      paramCount++;
      whereConditions.push(`e.price >= $${paramCount}`);
      queryParams.push(parseFloat(minPrice));
    }
    
    if (maxPrice && !isNaN(parseFloat(maxPrice))) {
      paramCount++;
      whereConditions.push(`e.price <= $${paramCount}`);
      queryParams.push(parseFloat(maxPrice));
    }

    // Add date range filter
    if (startDate) {
      paramCount++;
      whereConditions.push(`e.event_date >= $${paramCount}`);
      queryParams.push(new Date(startDate));
    }
    
    if (endDate) {
      paramCount++;
      whereConditions.push(`e.event_date <= $${paramCount}`);
      queryParams.push(new Date(endDate));
    }

    // Add location filter
    if (location) {
      paramCount++;
      whereConditions.push(`(v.city ILIKE $${paramCount} OR v.address ILIKE $${paramCount})`);
      queryParams.push(`%${location}%`);
    }

    const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

    // Get total count
    const countQuery = `
      SELECT COUNT(*) as total
      FROM events e
      LEFT JOIN categories c ON e.category_id = c.id
      LEFT JOIN venues v ON e.venue_id = v.id
      ${whereClause}
    `;
    const countResult = await query(countQuery, queryParams);
    const totalEvents = parseInt(countResult.rows[0].total);

    // Get events
    const eventsQuery = `
      SELECT 
        e.id, e.title, e.description, e.event_date, e.end_date, e.price, 
        e.total_tickets, e.available_tickets, e.image_url, e.is_featured,
        e.tags, e.age_restriction, e.created_at,
        c.name as category_name, c.icon as category_icon, c.color as category_color,
        v.name as venue_name, v.address as venue_address, v.city as venue_city,
        v.capacity as venue_capacity,
        u.first_name as organizer_first_name, u.last_name as organizer_last_name,
        COALESCE(AVG(r.rating), 0) as average_rating,
        COUNT(DISTINCT r.id) as review_count,
        COUNT(DISTINCT w.id) as wishlist_count
      FROM events e
      LEFT JOIN categories c ON e.category_id = c.id
      LEFT JOIN venues v ON e.venue_id = v.id
      LEFT JOIN users u ON e.organizer_id = u.id
      LEFT JOIN reviews r ON e.id = r.event_id AND r.is_approved = true
      LEFT JOIN wishlists w ON e.id = w.event_id
      ${whereClause}
      GROUP BY e.id, c.name, c.icon, c.color, v.name, v.address, v.city, v.capacity, u.first_name, u.last_name
      ORDER BY ${getSortClause(sortBy)}
      LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}
    `;

    queryParams.push(limit, offset);
    const eventsResult = await query(eventsQuery, queryParams);

    const events = eventsResult.rows.map(event => ({
      id: event.id,
      title: event.title,
      description: event.description,
      eventDate: event.event_date,
      endDate: event.end_date,
      price: parseFloat(event.price),
      totalTickets: event.total_tickets,
      availableTickets: event.available_tickets,
      imageUrl: event.image_url,
      isFeatured: event.is_featured,
      tags: event.tags || [],
      ageRestriction: event.age_restriction,
      createdAt: event.created_at,
      category: {
        name: event.category_name,
        icon: event.category_icon,
        color: event.category_color
      },
      venue: {
        name: event.venue_name,
        address: event.venue_address,
        city: event.venue_city,
        capacity: event.venue_capacity
      },
      organizer: {
        firstName: event.organizer_first_name,
        lastName: event.organizer_last_name
      },
      averageRating: parseFloat(event.average_rating) || 0,
      reviewCount: parseInt(event.review_count) || 0,
      wishlistCount: parseInt(event.wishlist_count) || 0
    }));

    const response = {
      events,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalEvents / limit),
        totalEvents,
        hasNext: page < Math.ceil(totalEvents / limit),
        hasPrev: page > 1
      }
    };

    console.log('📊 Events API response:', {
      eventsCount: events.length,
      totalEvents,
      pagination: response.pagination,
      firstEvent: events[0] ? { id: events[0].id, title: events[0].title } : null
    });

    res.json(response);
  } catch (error) {
    console.error('Get events error:', error);
    res.status(500).json({ message: 'Failed to fetch events' });
  }
});

// Get single event by ID
router.get('/:id', validateId, optionalAuth, async (req, res) => {
  try {
    const eventId = req.params.id;

    const eventQuery = `
      SELECT 
        e.*, 
        c.name as category_name, c.icon as category_icon, c.color as category_color,
        v.name as venue_name, v.address as venue_address, v.city as venue_city,
        v.state as venue_state, v.country as venue_country, v.capacity as venue_capacity,
        v.latitude as venue_latitude, v.longitude as venue_longitude,
        v.facilities as venue_facilities, v.contact_email as venue_contact_email,
        v.contact_phone as venue_contact_phone,
        u.first_name as organizer_first_name, u.last_name as organizer_last_name,
        u.email as organizer_email,
        COALESCE(AVG(r.rating), 0) as average_rating,
        COUNT(DISTINCT r.id) as review_count,
        COUNT(DISTINCT w.id) as wishlist_count
      FROM events e
      LEFT JOIN categories c ON e.category_id = c.id
      LEFT JOIN venues v ON e.venue_id = v.id
      LEFT JOIN users u ON e.organizer_id = u.id
      LEFT JOIN reviews r ON e.id = r.event_id AND r.is_approved = true
      LEFT JOIN wishlists w ON e.id = w.event_id
      WHERE e.id = $1 AND e.status = 'active'
      GROUP BY e.id, c.name, c.icon, c.color, v.name, v.address, v.city, v.state, 
               v.country, v.capacity, v.latitude, v.longitude, v.facilities, 
               v.contact_email, v.contact_phone, u.first_name, u.last_name, u.email
    `;

    const result = await query(eventQuery, [eventId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const event = result.rows[0];

    // Get reviews for this event
    const reviewsQuery = `
      SELECT r.id, r.rating, r.comment, r.created_at,
             u.first_name, u.last_name
      FROM reviews r
      JOIN users u ON r.user_id = u.id
      WHERE r.event_id = $1 AND r.is_approved = true
      ORDER BY r.created_at DESC
      LIMIT 10
    `;
    const reviewsResult = await query(reviewsQuery, [eventId]);

    const eventData = {
      id: event.id,
      title: event.title,
      description: event.description,
      eventDate: event.event_date,
      endDate: event.end_date,
      price: parseFloat(event.price),
      totalTickets: event.total_tickets,
      availableTickets: event.available_tickets,
      imageUrl: event.image_url,
      isFeatured: event.is_featured,
      tags: event.tags || [],
      ageRestriction: event.age_restriction,
      status: event.status,
      createdAt: event.created_at,
      category: {
        name: event.category_name,
        icon: event.category_icon,
        color: event.category_color
      },
      venue: {
        name: event.venue_name,
        address: event.venue_address,
        city: event.venue_city,
        state: event.venue_state,
        country: event.venue_country,
        capacity: event.venue_capacity,
        latitude: event.venue_latitude,
        longitude: event.venue_longitude,
        facilities: event.venue_facilities || [],
        contactEmail: event.venue_contact_email,
        contactPhone: event.venue_contact_phone
      },
      organizer: {
        firstName: event.organizer_first_name,
        lastName: event.organizer_last_name,
        email: event.organizer_email
      },
      averageRating: parseFloat(event.average_rating) || 0,
      reviewCount: parseInt(event.review_count) || 0,
      wishlistCount: parseInt(event.wishlist_count) || 0,
      reviews: reviewsResult.rows.map(review => ({
        id: review.id,
        rating: review.rating,
        comment: review.comment,
        createdAt: review.created_at,
        user: {
          firstName: review.first_name,
          lastName: review.last_name
        }
      }))
    };

    res.json(eventData);
  } catch (error) {
    console.error('Get event error:', error);
    res.status(500).json({ message: 'Failed to fetch event' });
  }
});

// Create new event (Admin/Organizer only)
router.post('/', authenticateToken, requireAdminOrOrganizer, validateEvent, async (req, res) => {
  try {
    const {
      title, description, categoryId, venueId, eventDate, endDate,
      price, totalTickets, imageUrl, tags, ageRestriction
    } = req.body;

    // If no venueId provided, get the first available venue or create a default one
    let finalVenueId = venueId;
    if (!finalVenueId) {
      const venueResult = await query('SELECT id FROM venues LIMIT 1');
      if (venueResult.rows.length > 0) {
        finalVenueId = venueResult.rows[0].id;
      } else {
        // Create a default venue if none exists
        const defaultVenueResult = await query(
          `INSERT INTO venues (name, address, city, country, capacity) 
           VALUES ($1, $2, $3, $4, $5) RETURNING id`,
          ['Default Venue', '123 Main Street', 'Default City', 'USA', 1000]
        );
        finalVenueId = defaultVenueResult.rows[0].id;
      }
    }

    const result = await query(
      `INSERT INTO events (
        title, description, category_id, venue_id, organizer_id, event_date, end_date,
        price, total_tickets, available_tickets, image_url, tags, age_restriction
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
      RETURNING id`,
      [title, description, categoryId, finalVenueId, req.user.id, eventDate, endDate,
       price, totalTickets, totalTickets, imageUrl || null, tags || [], ageRestriction || 0]
    );

    const eventId = result.rows[0].id;

    // Log admin action
    if (req.user.role === 'admin') {
      await query(
        'INSERT INTO admin_logs (admin_id, action, target_type, target_id, details) VALUES ($1, $2, $3, $4, $5)',
        [req.user.id, 'CREATE_EVENT', 'event', eventId, { title }]
      );
    }

    res.status(201).json({
      message: 'Event created successfully',
      eventId
    });
  } catch (error) {
    console.error('Create event error:', error);
    res.status(500).json({ 
      message: 'Failed to create event',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// Update event (Admin/Organizer only)
router.put('/:id', authenticateToken, requireAdminOrOrganizer, validateId, validateEvent, async (req, res) => {
  try {
    const eventId = req.params.id;
    const {
      title, description, categoryId, venueId, eventDate, endDate,
      price, totalTickets, imageUrl, tags, ageRestriction, status
    } = req.body;

    // Check if event exists and user has permission
    const existingEvent = await query(
      'SELECT organizer_id FROM events WHERE id = $1',
      [eventId]
    );

    if (existingEvent.rows.length === 0) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Only admin or the organizer can update
    if (req.user.role !== 'admin' && existingEvent.rows[0].organizer_id !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to update this event' });
    }

    // Calculate available tickets if total tickets changed
    const currentEvent = await query(
      'SELECT total_tickets, available_tickets FROM events WHERE id = $1',
      [eventId]
    );
    
    const currentTotal = currentEvent.rows[0].total_tickets;
    const currentAvailable = currentEvent.rows[0].available_tickets;
    const soldTickets = currentTotal - currentAvailable;
    const newAvailable = totalTickets - soldTickets;

    if (newAvailable < 0) {
      return res.status(400).json({ 
        message: 'Cannot reduce total tickets below already sold tickets',
        soldTickets,
        requestedTotal: totalTickets
      });
    }

    await query(
      `UPDATE events SET 
        title = $1, description = $2, category_id = $3, venue_id = $4,
        event_date = $5, end_date = $6, price = $7, total_tickets = $8,
        available_tickets = $9, image_url = $10, tags = $11, age_restriction = $12,
        status = COALESCE($13, status), updated_at = CURRENT_TIMESTAMP
      WHERE id = $14`,
      [title, description, categoryId, venueId, eventDate, endDate, price,
       totalTickets, newAvailable, imageUrl, tags, ageRestriction, status, eventId]
    );

    // Log admin action
    if (req.user.role === 'admin') {
      await query(
        'INSERT INTO admin_logs (admin_id, action, target_type, target_id, details) VALUES ($1, $2, $3, $4, $5)',
        [req.user.id, 'UPDATE_EVENT', 'event', eventId, { title }]
      );
    }

    res.json({ message: 'Event updated successfully' });
  } catch (error) {
    console.error('Update event error:', error);
    res.status(500).json({ message: 'Failed to update event' });
  }
});

// Delete event (Admin only)
router.delete('/:id', authenticateToken, requireAdminOrOrganizer, validateId, async (req, res) => {
  try {
    const eventId = req.params.id;

    // Check if event exists and user has permission
    const existingEvent = await query(
      'SELECT title, organizer_id FROM events WHERE id = $1',
      [eventId]
    );

    if (existingEvent.rows.length === 0) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Only admin or the organizer can delete
    if (req.user.role !== 'admin' && existingEvent.rows[0].organizer_id !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to delete this event' });
    }

    // Check if there are any bookings
    const bookingsResult = await query(
      'SELECT COUNT(*) as booking_count FROM bookings WHERE event_id = $1 AND booking_status = $2',
      [eventId, 'confirmed']
    );

    const bookingCount = parseInt(bookingsResult.rows[0].booking_count);
    if (bookingCount > 0) {
      return res.status(400).json({ 
        message: 'Cannot delete event with confirmed bookings',
        bookingCount
      });
    }

    // Soft delete by updating status
    await query(
      'UPDATE events SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
      ['cancelled', eventId]
    );

    // Log admin action
    await query(
      'INSERT INTO admin_logs (admin_id, action, target_type, target_id, details) VALUES ($1, $2, $3, $4, $5)',
      [req.user.id, 'DELETE_EVENT', 'event', eventId, { title: existingEvent.rows[0].title }]
    );

    res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    console.error('Delete event error:', error);
    res.status(500).json({ message: 'Failed to delete event' });
  }
});

// Test endpoint for debugging validation
router.post('/test-validation', authenticateToken, requireAdminOrOrganizer, (req, res) => {
  console.log('Test validation endpoint - received data:', JSON.stringify(req.body, null, 2));
  res.json({ message: 'Validation test passed', receivedData: req.body });
});

// Debug endpoint to check events
router.get('/debug', authenticateToken, async (req, res) => {
  try {
    const result = await query(`
      SELECT e.id, e.title, e.organizer_id, e.status, e.event_date, e.created_at,
             c.name as category_name, c.id as category_id,
             u.first_name, u.last_name, u.role
      FROM events e
      LEFT JOIN users u ON e.organizer_id = u.id
      LEFT JOIN categories c ON e.category_id = c.id
      ORDER BY e.created_at DESC
      LIMIT 20
    `);
    
    res.json({
      message: 'Debug events data',
      currentUser: { id: req.user.id, role: req.user.role },
      events: result.rows
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Test category filtering endpoint
router.get('/test-category/:categoryName', async (req, res) => {
  try {
    const categoryName = req.params.categoryName;
    
    // Test the exact query used in main endpoint
    const result = await query(`
      SELECT e.id, e.title, c.name as category_name, c.id as category_id
      FROM events e
      LEFT JOIN categories c ON e.category_id = c.id
      WHERE e.status = 'active' 
        AND (c.name = $1 OR c.name ILIKE $2)
      ORDER BY e.created_at DESC
    `, [categoryName, `%${categoryName}%`]);
    
    res.json({
      message: 'Category filter test',
      categoryName,
      eventsFound: result.rows.length,
      events: result.rows
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get nearby events based on location
router.get('/nearby', async (req, res) => {
  try {
    const { latitude, longitude, radius = 50 } = req.query;

    if (!latitude || !longitude) {
      return res.status(400).json({ message: 'Latitude and longitude are required' });
    }

    const lat = parseFloat(latitude);
    const lng = parseFloat(longitude);
    const radiusKm = parseFloat(radius);

    // Query events with venues that have coordinates within radius
    // Using Haversine formula for distance calculation
    const eventsQuery = `
      SELECT 
        e.id, e.title, e.description, e.event_date, e.price, 
        e.available_tickets, e.image_url, e.is_featured,
        c.name as category_name, c.color as category_color,
        v.name as venue_name, v.city as venue_city, v.latitude, v.longitude,
        (
          6371 * acos(
            cos(radians($1)) * cos(radians(v.latitude)) * 
            cos(radians(v.longitude) - radians($2)) + 
            sin(radians($1)) * sin(radians(v.latitude))
          )
        ) AS distance
      FROM events e
      LEFT JOIN categories c ON e.category_id = c.id
      LEFT JOIN venues v ON e.venue_id = v.id
      WHERE e.status = 'active' 
        AND e.event_date > NOW()
        AND v.latitude IS NOT NULL 
        AND v.longitude IS NOT NULL
        AND (
          6371 * acos(
            cos(radians($1)) * cos(radians(v.latitude)) * 
            cos(radians(v.longitude) - radians($2)) + 
            sin(radians($1)) * sin(radians(v.latitude))
          )
        ) <= $3
      ORDER BY distance ASC, e.event_date ASC
      LIMIT 50
    `;

    const eventsResult = await query(eventsQuery, [lat, lng, radiusKm]);

    const events = eventsResult.rows.map(event => ({
      id: event.id,
      title: event.title,
      description: event.description,
      eventDate: event.event_date,
      price: parseFloat(event.price),
      availableTickets: event.available_tickets,
      imageUrl: event.image_url,
      isFeatured: event.is_featured,
      distance: parseFloat(event.distance),
      category: {
        name: event.category_name,
        color: event.category_color
      },
      venue: {
        name: event.venue_name,
        city: event.venue_city,
        latitude: event.latitude,
        longitude: event.longitude
      }
    }));

    res.json({
      data: {
        events,
        userLocation: { latitude: lat, longitude: lng },
        radius: radiusKm,
        totalEvents: events.length
      }
    });
  } catch (error) {
    console.error('Get nearby events error:', error);
    res.status(500).json({ message: 'Failed to fetch nearby events' });
  }
});

module.exports = router;