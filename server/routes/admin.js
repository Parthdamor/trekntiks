const express = require('express');
const { query } = require('../config/database');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const { validatePagination } = require('../middleware/validation');

const router = express.Router();

// Dashboard statistics
router.get('/dashboard', authenticateToken, requireAdmin, async (req, res) => {
  try {
    // Get various statistics
    const stats = await Promise.all([
      // Total users
      query('SELECT COUNT(*) as count FROM users WHERE role = $1', ['user']),
      // Total events
      query('SELECT COUNT(*) as count FROM events WHERE status = $1', ['active']),
      // Total bookings
      query('SELECT COUNT(*) as count FROM bookings WHERE booking_status = $1', ['confirmed']),
      // Total revenue
      query('SELECT COALESCE(SUM(total_amount), 0) as total FROM bookings WHERE payment_status = $1', ['completed']),
      // Recent bookings
      query(`
        SELECT b.id, b.booking_reference, b.total_amount, b.created_at,
               e.title as event_title, u.first_name, u.last_name
        FROM bookings b
        JOIN events e ON b.event_id = e.id
        JOIN users u ON b.user_id = u.id
        ORDER BY b.created_at DESC
        LIMIT 10
      `),
      // Popular events
      query(`
        SELECT e.id, e.title, COUNT(b.id) as booking_count,
               SUM(b.quantity) as total_tickets_sold
        FROM events e
        LEFT JOIN bookings b ON e.id = b.event_id AND b.booking_status = 'confirmed'
        WHERE e.status = 'active'
        GROUP BY e.id, e.title
        ORDER BY booking_count DESC
        LIMIT 5
      `),
      // Monthly revenue
      query(`
        SELECT 
          DATE_TRUNC('month', created_at) as month,
          SUM(total_amount) as revenue,
          COUNT(*) as bookings
        FROM bookings 
        WHERE payment_status = 'completed' 
          AND created_at >= CURRENT_DATE - INTERVAL '12 months'
        GROUP BY DATE_TRUNC('month', created_at)
        ORDER BY month DESC
      `)
    ]);

    const dashboard = {
      totalUsers: parseInt(stats[0].rows[0].count),
      totalEvents: parseInt(stats[1].rows[0].count),
      totalBookings: parseInt(stats[2].rows[0].count),
      totalRevenue: parseFloat(stats[3].rows[0].total),
      recentBookings: stats[4].rows.map(booking => ({
        id: booking.id,
        reference: booking.booking_reference,
        amount: parseFloat(booking.total_amount),
        createdAt: booking.created_at,
        eventTitle: booking.event_title,
        customerName: `${booking.first_name} ${booking.last_name}`
      })),
      popularEvents: stats[5].rows.map(event => ({
        id: event.id,
        title: event.title,
        bookingCount: parseInt(event.booking_count) || 0,
        ticketsSold: parseInt(event.total_tickets_sold) || 0
      })),
      monthlyRevenue: stats[6].rows.map(row => ({
        month: row.month,
        revenue: parseFloat(row.revenue),
        bookings: parseInt(row.bookings)
      }))
    };

    res.json(dashboard);
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ message: 'Failed to fetch dashboard data' });
  }
});

// Get all users
router.get('/users', authenticateToken, requireAdmin, validatePagination, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const offset = (page - 1) * limit;
    const role = req.query.role;
    const search = req.query.search;

    let whereConditions = [];
    let queryParams = [];
    let paramCount = 0;

    if (role) {
      paramCount++;
      whereConditions.push(`role = $${paramCount}`);
      queryParams.push(role);
    }

    if (search) {
      paramCount++;
      whereConditions.push(`(first_name ILIKE $${paramCount} OR last_name ILIKE $${paramCount} OR email ILIKE $${paramCount})`);
      queryParams.push(`%${search}%`);
    }

    const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

    // Get total count
    const countQuery = `SELECT COUNT(*) as total FROM users ${whereClause}`;
    const countResult = await query(countQuery, queryParams);
    const totalUsers = parseInt(countResult.rows[0].total);

    // Get users
    const usersQuery = `
      SELECT id, email, first_name, last_name, phone, role, is_verified, 
             profile_image, created_at, updated_at
      FROM users
      ${whereClause}
      ORDER BY created_at DESC
      LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}
    `;

    queryParams.push(limit, offset);
    const usersResult = await query(usersQuery, queryParams);

    const users = usersResult.rows.map(user => ({
      id: user.id,
      email: user.email,
      firstName: user.first_name,
      lastName: user.last_name,
      phone: user.phone,
      role: user.role,
      isVerified: user.is_verified,
      profileImage: user.profile_image,
      createdAt: user.created_at,
      updatedAt: user.updated_at
    }));

    res.json({
      users,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalUsers / limit),
        totalUsers,
        hasNext: page < Math.ceil(totalUsers / limit),
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ message: 'Failed to fetch users' });
  }
});

// Update user role
router.put('/users/:id/role', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const userId = req.params.id;
    const { role } = req.body;

    if (!['user', 'organizer', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }

    // Prevent admin from changing their own role
    if (parseInt(userId) === req.user.id) {
      return res.status(400).json({ message: 'Cannot change your own role' });
    }

    const result = await query(
      'UPDATE users SET role = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING first_name, last_name',
      [role, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Log admin action
    await query(
      'INSERT INTO admin_logs (admin_id, action, target_type, target_id, details) VALUES ($1, $2, $3, $4, $5)',
      [req.user.id, 'UPDATE_USER_ROLE', 'user', userId, { newRole: role, userName: `${result.rows[0].first_name} ${result.rows[0].last_name}` }]
    );

    res.json({ message: 'User role updated successfully' });
  } catch (error) {
    console.error('Update user role error:', error);
    res.status(500).json({ message: 'Failed to update user role' });
  }
});

// Delete user
router.delete('/users/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const userId = req.params.id;

    // Prevent admin from deleting themselves
    if (parseInt(userId) === req.user.id) {
      return res.status(400).json({ message: 'Cannot delete your own account' });
    }

    // Get user details before deletion
    const userResult = await query(
      'SELECT first_name, last_name, email FROM users WHERE id = $1',
      [userId]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    const user = userResult.rows[0];

    // Check if user has any confirmed bookings
    const bookingsResult = await query(
      'SELECT COUNT(*) as count FROM bookings WHERE user_id = $1 AND booking_status = $2',
      [userId, 'confirmed']
    );

    const bookingCount = parseInt(bookingsResult.rows[0].count);
    if (bookingCount > 0) {
      return res.status(400).json({ 
        message: 'Cannot delete user with confirmed bookings',
        bookingCount
      });
    }

    // Delete user (cascade will handle related records)
    await query('DELETE FROM users WHERE id = $1', [userId]);

    // Log admin action
    await query(
      'INSERT INTO admin_logs (admin_id, action, target_type, target_id, details) VALUES ($1, $2, $3, $4, $5)',
      [req.user.id, 'DELETE_USER', 'user', userId, { userName: `${user.first_name} ${user.last_name}`, email: user.email }]
    );

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ message: 'Failed to delete user' });
  }
});

// Get admin logs
router.get('/logs', authenticateToken, requireAdmin, validatePagination, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const offset = (page - 1) * limit;
    const action = req.query.action;

    let whereClause = '';
    let queryParams = [];

    if (action) {
      whereClause = 'WHERE al.action = $1';
      queryParams.push(action);
    }

    // Get total count
    const countQuery = `SELECT COUNT(*) as total FROM admin_logs al ${whereClause}`;
    const countResult = await query(countQuery, queryParams);
    const totalLogs = parseInt(countResult.rows[0].total);

    // Get logs
    const logsQuery = `
      SELECT al.id, al.action, al.target_type, al.target_id, al.details, 
             al.ip_address, al.created_at,
             u.first_name, u.last_name, u.email
      FROM admin_logs al
      LEFT JOIN users u ON al.admin_id = u.id
      ${whereClause}
      ORDER BY al.created_at DESC
      LIMIT $${queryParams.length + 1} OFFSET $${queryParams.length + 2}
    `;

    queryParams.push(limit, offset);
    const logsResult = await query(logsQuery, queryParams);

    const logs = logsResult.rows.map(log => ({
      id: log.id,
      action: log.action,
      targetType: log.target_type,
      targetId: log.target_id,
      details: log.details,
      ipAddress: log.ip_address,
      createdAt: log.created_at,
      admin: log.first_name ? {
        firstName: log.first_name,
        lastName: log.last_name,
        email: log.email
      } : null
    }));

    res.json({
      logs,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalLogs / limit),
        totalLogs,
        hasNext: page < Math.ceil(totalLogs / limit),
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get admin logs error:', error);
    res.status(500).json({ message: 'Failed to fetch admin logs' });
  }
});

// System health check
router.get('/health', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const healthChecks = await Promise.all([
      // Database connection
      query('SELECT 1 as db_status'),
      // Check for recent activity
      query('SELECT COUNT(*) as recent_bookings FROM bookings WHERE created_at > CURRENT_TIMESTAMP - INTERVAL \'24 hours\''),
      // Check for system errors (you might want to implement error logging)
      query('SELECT COUNT(*) as total_users FROM users'),
      query('SELECT COUNT(*) as total_events FROM events WHERE status = \'active\'')
    ]);

    const health = {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      database: {
        status: healthChecks[0].rows.length > 0 ? 'connected' : 'disconnected'
      },
      metrics: {
        recentBookings: parseInt(healthChecks[1].rows[0].recent_bookings),
        totalUsers: parseInt(healthChecks[2].rows[0].total_users),
        activeEvents: parseInt(healthChecks[3].rows[0].total_events)
      },
      uptime: process.uptime()
    };

    res.json(health);
  } catch (error) {
    console.error('Health check error:', error);
    res.status(500).json({ 
      status: 'unhealthy',
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

module.exports = router;