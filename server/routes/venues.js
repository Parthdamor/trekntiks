const express = require('express');
const { query } = require('../config/database');
const { authenticateToken, requireAdminOrOrganizer } = require('../middleware/auth');
const { validateVenue, validateId, validatePagination } = require('../middleware/validation');

const router = express.Router();

// Get all venues
router.get('/', validatePagination, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const offset = (page - 1) * limit;
    const search = req.query.search;

    let whereClause = '';
    let queryParams = [];
    let paramCount = 0;

    // Add search filter
    if (search) {
      paramCount++;
      whereClause = `WHERE (name ILIKE $${paramCount} OR city ILIKE $${paramCount} OR address ILIKE $${paramCount})`;
      queryParams.push(`%${search}%`);
    }

    // Get total count
    const countQuery = `SELECT COUNT(*) as total FROM venues ${whereClause}`;
    const countResult = await query(countQuery, queryParams);
    const totalVenues = parseInt(countResult.rows[0].total);

    // Get venues
    const venuesQuery = `
      SELECT id, name, address, city, state, country, capacity, latitude, longitude, 
             facilities, contact_email, contact_phone, created_at
      FROM venues 
      ${whereClause}
      ORDER BY name ASC 
      LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}
    `;
    queryParams.push(limit, offset);
    const venuesResult = await query(venuesQuery, queryParams);

    const venues = venuesResult.rows.map(venue => ({
      id: venue.id,
      name: venue.name,
      address: venue.address,
      city: venue.city,
      state: venue.state,
      country: venue.country,
      capacity: venue.capacity,
      latitude: venue.latitude,
      longitude: venue.longitude,
      facilities: venue.facilities || [],
      contactEmail: venue.contact_email,
      contactPhone: venue.contact_phone,
      createdAt: venue.created_at
    }));

    res.json({
      data: venues,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalVenues / limit),
        totalVenues,
        hasNext: page < Math.ceil(totalVenues / limit),
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get venues error:', error);
    res.status(500).json({ message: 'Failed to fetch venues' });
  }
});

// Get single venue
router.get('/:id', validateId, async (req, res) => {
  try {
    const venueId = req.params.id;

    const venueResult = await query(
      `SELECT * FROM venues WHERE id = $1`,
      [venueId]
    );

    if (venueResult.rows.length === 0) {
      return res.status(404).json({ message: 'Venue not found' });
    }

    const venue = venueResult.rows[0];

    res.json({
      data: {
        id: venue.id,
        name: venue.name,
        address: venue.address,
        city: venue.city,
        state: venue.state,
        country: venue.country,
        postalCode: venue.postal_code,
        capacity: venue.capacity,
        latitude: venue.latitude,
        longitude: venue.longitude,
        facilities: venue.facilities || [],
        contactEmail: venue.contact_email,
        contactPhone: venue.contact_phone,
        createdAt: venue.created_at
      }
    });
  } catch (error) {
    console.error('Get venue error:', error);
    res.status(500).json({ message: 'Failed to fetch venue' });
  }
});

// Create venue (Admin/Organizer only)
router.post('/', authenticateToken, requireAdminOrOrganizer, validateVenue, async (req, res) => {
  try {
    console.log('🏢 Creating venue with data:', JSON.stringify(req.body, null, 2));
    
    const {
      name, address, city, state, country, postalCode, capacity,
      latitude, longitude, facilities, contactEmail, contactPhone
    } = req.body;

    // Additional validation logging
    console.log('📊 Venue validation check:');
    console.log(`- Name: "${name}" (length: ${name?.length})`);
    console.log(`- Address: "${address}" (length: ${address?.length})`);
    console.log(`- City: "${city}" (length: ${city?.length})`);
    console.log(`- Country: "${country}" (length: ${country?.length})`);
    console.log(`- Capacity: ${capacity} (type: ${typeof capacity})`);

    const result = await query(
      `INSERT INTO venues (
        name, address, city, state, country, postal_code, capacity,
        latitude, longitude, facilities, contact_email, contact_phone
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      RETURNING id`,
      [name, address, city, state, country, postalCode, capacity,
       latitude, longitude, facilities, contactEmail, contactPhone]
    );

    console.log('✅ Venue created successfully with ID:', result.rows[0].id);

    res.status(201).json({
      message: 'Venue created successfully',
      venueId: result.rows[0].id
    });
  } catch (error) {
    console.error('❌ Create venue error:', error);
    console.error('❌ Error details:', error.message);
    res.status(500).json({ message: 'Failed to create venue' });
  }
});

// Update venue (Admin/Organizer only)
router.put('/:id', authenticateToken, requireAdminOrOrganizer, validateId, validateVenue, async (req, res) => {
  try {
    const venueId = req.params.id;
    const {
      name, address, city, state, country, postalCode, capacity,
      latitude, longitude, facilities, contactEmail, contactPhone
    } = req.body;

    const result = await query(
      `UPDATE venues SET 
        name = $1, address = $2, city = $3, state = $4, country = $5, 
        postal_code = $6, capacity = $7, latitude = $8, longitude = $9, 
        facilities = $10, contact_email = $11, contact_phone = $12
      WHERE id = $13
      RETURNING id`,
      [name, address, city, state, country, postalCode, capacity,
       latitude, longitude, facilities, contactEmail, contactPhone, venueId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Venue not found' });
    }

    res.json({
      message: 'Venue updated successfully'
    });
  } catch (error) {
    console.error('Update venue error:', error);
    res.status(500).json({ message: 'Failed to update venue' });
  }
});

// Delete venue (Admin/Organizer only)
router.delete('/:id', authenticateToken, requireAdminOrOrganizer, validateId, async (req, res) => {
  try {
    const venueId = req.params.id;

    // Check if venue is being used by any events
    const eventsResult = await query(
      'SELECT COUNT(*) as count FROM events WHERE venue_id = $1',
      [venueId]
    );

    const eventCount = parseInt(eventsResult.rows[0].count);
    if (eventCount > 0) {
      return res.status(400).json({ 
        message: `Cannot delete venue. It is being used by ${eventCount} event(s).` 
      });
    }

    const result = await query(
      'DELETE FROM venues WHERE id = $1 RETURNING id',
      [venueId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Venue not found' });
    }

    res.json({
      message: 'Venue deleted successfully'
    });
  } catch (error) {
    console.error('Delete venue error:', error);
    res.status(500).json({ message: 'Failed to delete venue' });
  }
});

module.exports = router;