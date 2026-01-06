const express = require('express');
const router = express.Router();
const { authenticateToken, requireAdminOrOrganizer } = require('../middleware/auth');
const { pool } = require('../config/database');

// Get all ticket types for an event
router.get('/events/:eventId/ticket-types', async (req, res) => {
  try {
    const { eventId } = req.params;
    
    const result = await pool.query(
      `SELECT * FROM ticket_types 
       WHERE event_id = $1 AND is_active = true 
       ORDER BY sort_order ASC, price ASC`,
      [eventId]
    );
    
    res.json({
      success: true,
      data: result.rows
    });
  } catch (error) {
    console.error('Error fetching ticket types:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch ticket types'
    });
  }
});

// Create ticket type (Admin/Organizer only)
router.post('/events/:eventId/ticket-types', authenticateToken, requireAdminOrOrganizer, async (req, res) => {
  const client = await pool.connect();
  
  try {
    const { eventId } = req.params;
    const {
      name,
      description,
      price,
      total_tickets,
      benefits,
      color,
      sort_order,
      valid_from,
      valid_until
    } = req.body;
    
    // Verify event exists and user has permission
    const eventCheck = await client.query(
      'SELECT * FROM events WHERE id = $1',
      [eventId]
    );
    
    if (eventCheck.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }
    
    const event = eventCheck.rows[0];
    
    // Check if user is organizer of this event or admin
    if (req.user.role !== 'admin' && event.organizer_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to add ticket types to this event'
      });
    }
    
    await client.query('BEGIN');
    
    // Insert ticket type
    const result = await client.query(
      `INSERT INTO ticket_types (
        event_id, name, description, price, total_tickets, 
        available_tickets, benefits, color, sort_order, 
        valid_from, valid_until
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      RETURNING *`,
      [
        eventId,
        name,
        description,
        price,
        total_tickets,
        total_tickets, // available_tickets = total_tickets initially
        benefits || [],
        color || '#6B7280',
        sort_order || 0,
        valid_from || null,
        valid_until || null
      ]
    );
    
    await client.query('COMMIT');
    
    res.status(201).json({
      success: true,
      message: 'Ticket type created successfully',
      data: result.rows[0]
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error creating ticket type:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create ticket type'
    });
  } finally {
    client.release();
  }
});

// Update ticket type
router.put('/ticket-types/:id', authenticateToken, requireAdminOrOrganizer, async (req, res) => {
  const client = await pool.connect();
  
  try {
    const { id } = req.params;
    const {
      name,
      description,
      price,
      total_tickets,
      benefits,
      color,
      sort_order,
      is_active,
      valid_from,
      valid_until
    } = req.body;
    
    // Get ticket type and verify permissions
    const ticketTypeCheck = await client.query(
      `SELECT tt.*, e.organizer_id 
       FROM ticket_types tt
       JOIN events e ON tt.event_id = e.id
       WHERE tt.id = $1`,
      [id]
    );
    
    if (ticketTypeCheck.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Ticket type not found'
      });
    }
    
    const ticketType = ticketTypeCheck.rows[0];
    
    // Check permissions
    if (req.user.role !== 'admin' && ticketType.organizer_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this ticket type'
      });
    }
    
    await client.query('BEGIN');
    
    // Calculate new available tickets if total changed
    let available_tickets = ticketType.available_tickets;
    if (total_tickets !== undefined && total_tickets !== ticketType.total_tickets) {
      const sold = ticketType.total_tickets - ticketType.available_tickets;
      available_tickets = Math.max(0, total_tickets - sold);
    }
    
    // Update ticket type
    const result = await client.query(
      `UPDATE ticket_types SET
        name = COALESCE($1, name),
        description = COALESCE($2, description),
        price = COALESCE($3, price),
        total_tickets = COALESCE($4, total_tickets),
        available_tickets = COALESCE($5, available_tickets),
        benefits = COALESCE($6, benefits),
        color = COALESCE($7, color),
        sort_order = COALESCE($8, sort_order),
        is_active = COALESCE($9, is_active),
        valid_from = COALESCE($10, valid_from),
        valid_until = COALESCE($11, valid_until),
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $12
      RETURNING *`,
      [
        name,
        description,
        price,
        total_tickets,
        available_tickets,
        benefits,
        color,
        sort_order,
        is_active,
        valid_from,
        valid_until,
        id
      ]
    );
    
    await client.query('COMMIT');
    
    res.json({
      success: true,
      message: 'Ticket type updated successfully',
      data: result.rows[0]
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error updating ticket type:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update ticket type'
    });
  } finally {
    client.release();
  }
});

// Delete ticket type
router.delete('/ticket-types/:id', authenticateToken, requireAdminOrOrganizer, async (req, res) => {
  const client = await pool.connect();
  
  try {
    const { id } = req.params;
    
    // Check if ticket type has bookings
    const bookingsCheck = await client.query(
      'SELECT COUNT(*) as count FROM bookings WHERE ticket_type_id = $1',
      [id]
    );
    
    if (parseInt(bookingsCheck.rows[0].count) > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete ticket type with existing bookings. Deactivate it instead.'
      });
    }
    
    // Get ticket type and verify permissions
    const ticketTypeCheck = await client.query(
      `SELECT tt.*, e.organizer_id 
       FROM ticket_types tt
       JOIN events e ON tt.event_id = e.id
       WHERE tt.id = $1`,
      [id]
    );
    
    if (ticketTypeCheck.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Ticket type not found'
      });
    }
    
    const ticketType = ticketTypeCheck.rows[0];
    
    // Check permissions
    if (req.user.role !== 'admin' && ticketType.organizer_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this ticket type'
      });
    }
    
    await client.query('BEGIN');
    
    await client.query('DELETE FROM ticket_types WHERE id = $1', [id]);
    
    await client.query('COMMIT');
    
    res.json({
      success: true,
      message: 'Ticket type deleted successfully'
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error deleting ticket type:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete ticket type'
    });
  } finally {
    client.release();
  }
});

module.exports = router;
