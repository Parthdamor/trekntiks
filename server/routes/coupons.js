const express = require('express');
const { query } = require('../config/database');
const { authenticateToken, requireAdminOrOrganizer } = require('../middleware/auth');
const { validateId, validatePagination } = require('../middleware/validation');

const router = express.Router();

// Create coupon (Admin/Organizer only)
router.post('/', authenticateToken, requireAdminOrOrganizer, async (req, res) => {
  try {
    const {
      code,
      description,
      discountType, // 'percentage' or 'fixed'
      discountValue,
      minOrderAmount,
      maxDiscountAmount,
      usageLimit,
      userUsageLimit, // 'once_per_user' or 'multiple_per_user'
      validFrom,
      validUntil,
      applicableEvents, // array of event IDs, empty for all events
      isActive
    } = req.body;

    // Validate coupon code
    if (!code || code.length < 3) {
      return res.status(400).json({ message: 'Coupon code must be at least 3 characters' });
    }

    // Check if coupon code already exists
    const existingCoupon = await query(
      'SELECT id FROM coupons WHERE UPPER(code) = UPPER($1)',
      [code]
    );

    if (existingCoupon.rows.length > 0) {
      return res.status(400).json({ message: 'Coupon code already exists' });
    }

    // Validate discount
    if (discountType === 'percentage' && (discountValue <= 0 || discountValue > 100)) {
      return res.status(400).json({ message: 'Percentage discount must be between 1-100' });
    }

    if (discountType === 'fixed' && discountValue <= 0) {
      return res.status(400).json({ message: 'Fixed discount must be greater than 0' });
    }

    // Create coupon
    let couponResult;
    try {
      // Try with user_usage_limit column first
      couponResult = await query(
        `INSERT INTO coupons (
          code, description, discount_type, discount_value, min_order_amount,
          max_discount_amount, usage_limit, user_usage_limit, valid_from, valid_until,
          applicable_events, is_active, created_by
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13) RETURNING id`,
        [
          code.toUpperCase(),
          description,
          discountType,
          discountValue,
          minOrderAmount || 0,
          maxDiscountAmount,
          usageLimit,
          userUsageLimit || 'once_per_user',
          validFrom,
          validUntil,
          applicableEvents || [],
          isActive !== false,
          req.user.id
        ]
      );
    } catch (error) {
      // If column doesn't exist, try without user_usage_limit
      if (error.message.includes('user_usage_limit') || error.message.includes('column')) {
        console.log('user_usage_limit column not found, creating without it...');
        couponResult = await query(
          `INSERT INTO coupons (
            code, description, discount_type, discount_value, min_order_amount,
            max_discount_amount, usage_limit, valid_from, valid_until,
            applicable_events, is_active, created_by
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) RETURNING id`,
          [
            code.toUpperCase(),
            description,
            discountType,
            discountValue,
            minOrderAmount || 0,
            maxDiscountAmount,
            usageLimit,
            validFrom,
            validUntil,
            applicableEvents || [],
            isActive !== false,
            req.user.id
          ]
        );
      } else {
        throw error;
      }
    }

    res.status(201).json({
      message: 'Coupon created successfully',
      couponId: couponResult.rows[0].id
    });
  } catch (error) {
    console.error('Create coupon error:', error);
    res.status(500).json({ message: 'Failed to create coupon' });
  }
});

// Validate and apply coupon
router.post('/validate', authenticateToken, async (req, res) => {
  try {
    const { code, eventId, orderAmount } = req.body;

    if (!code || !eventId || !orderAmount) {
      return res.status(400).json({ message: 'Code, event ID, and order amount are required' });
    }

    // Get coupon details
    const couponResult = await query(
      `SELECT * FROM coupons 
       WHERE UPPER(code) = UPPER($1) AND is_active = true 
       AND (valid_from IS NULL OR valid_from <= CURRENT_TIMESTAMP)
       AND (valid_until IS NULL OR valid_until >= CURRENT_TIMESTAMP)`,
      [code]
    );

    if (couponResult.rows.length === 0) {
      return res.status(404).json({ message: 'Invalid or expired coupon code' });
    }

    const coupon = couponResult.rows[0];

    // Check if coupon is applicable to this event
    if (coupon.applicable_events.length > 0 && !coupon.applicable_events.includes(parseInt(eventId))) {
      return res.status(400).json({ message: 'Coupon is not applicable to this event' });
    }

    // Check minimum order amount
    if (coupon.min_order_amount && orderAmount < coupon.min_order_amount) {
      return res.status(400).json({ 
        message: `Minimum order amount is $${coupon.min_order_amount}` 
      });
    }

    // Check usage limit
    if (coupon.usage_limit) {
      const usageResult = await query(
        'SELECT COUNT(*) as usage_count FROM coupon_usage WHERE coupon_id = $1',
        [coupon.id]
      );
      
      const usageCount = parseInt(usageResult.rows[0].usage_count);
      if (usageCount >= coupon.usage_limit) {
        return res.status(400).json({ message: 'Coupon usage limit exceeded' });
      }
    }

    // Check if user already used this coupon (only if once_per_user)
    const userUsageLimit = coupon.user_usage_limit || 'once_per_user'; // Default to once_per_user if column doesn't exist
    if (userUsageLimit === 'once_per_user') {
      const userUsageResult = await query(
        'SELECT id FROM coupon_usage WHERE coupon_id = $1 AND user_id = $2',
        [coupon.id, req.user.id]
      );

      if (userUsageResult.rows.length > 0) {
        return res.status(400).json({ message: 'You have already used this coupon' });
      }
    }

    // Calculate discount
    let discountAmount = 0;
    if (coupon.discount_type === 'percentage') {
      discountAmount = (orderAmount * coupon.discount_value) / 100;
    } else {
      discountAmount = coupon.discount_value;
    }

    // Apply maximum discount limit
    if (coupon.max_discount_amount && discountAmount > coupon.max_discount_amount) {
      discountAmount = coupon.max_discount_amount;
    }

    // Ensure discount doesn't exceed order amount
    discountAmount = Math.min(discountAmount, orderAmount);

    res.json({
      valid: true,
      coupon: {
        id: coupon.id,
        code: coupon.code,
        description: coupon.description,
        discountType: coupon.discount_type,
        discountValue: coupon.discount_value,
        userUsageLimit: coupon.user_usage_limit || 'once_per_user'
      },
      discountAmount: parseFloat(discountAmount.toFixed(2)),
      finalAmount: parseFloat((orderAmount - discountAmount).toFixed(2))
    });
  } catch (error) {
    console.error('Validate coupon error:', error);
    res.status(500).json({ message: 'Failed to validate coupon' });
  }
});

// Record coupon usage (called during booking)
router.post('/use', authenticateToken, async (req, res) => {
  try {
    const { couponId, bookingId, discountAmount } = req.body;

    // Record coupon usage
    await query(
      `INSERT INTO coupon_usage (coupon_id, user_id, booking_id, discount_amount)
       VALUES ($1, $2, $3, $4)`,
      [couponId, req.user.id, bookingId, discountAmount]
    );

    res.json({ message: 'Coupon usage recorded successfully' });
  } catch (error) {
    console.error('Record coupon usage error:', error);
    res.status(500).json({ message: 'Failed to record coupon usage' });
  }
});

// Get all coupons (Admin/Organizer)
router.get('/', authenticateToken, requireAdminOrOrganizer, validatePagination, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;
    const status = req.query.status; // active, expired, all

    let whereConditions = [];
    let queryParams = [];

    // Filter by creator (organizers see only their coupons)
    if (req.user.role === 'organizer') {
      whereConditions.push('created_by = $1');
      queryParams.push(req.user.id);
    }

    // Filter by status
    if (status === 'active') {
      whereConditions.push('is_active = true AND (valid_until IS NULL OR valid_until >= CURRENT_TIMESTAMP)');
    } else if (status === 'expired') {
      whereConditions.push('is_active = false OR valid_until < CURRENT_TIMESTAMP');
    }

    const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

    // Get total count
    const countQuery = `SELECT COUNT(*) as total FROM coupons ${whereClause}`;
    const countResult = await query(countQuery, queryParams);
    const totalCoupons = parseInt(countResult.rows[0].total);

    // Get coupons with usage statistics
    const couponsQuery = `
      SELECT 
        c.*,
        u.first_name as creator_first_name,
        u.last_name as creator_last_name,
        COALESCE(usage_stats.usage_count, 0) as usage_count,
        COALESCE(usage_stats.total_discount, 0) as total_discount
      FROM coupons c
      LEFT JOIN users u ON c.created_by = u.id
      LEFT JOIN (
        SELECT 
          coupon_id,
          COUNT(*) as usage_count,
          SUM(discount_amount) as total_discount
        FROM coupon_usage
        GROUP BY coupon_id
      ) usage_stats ON c.id = usage_stats.coupon_id
      ${whereClause}
      ORDER BY c.created_at DESC
      LIMIT $${queryParams.length + 1} OFFSET $${queryParams.length + 2}
    `;

    queryParams.push(limit, offset);
    const couponsResult = await query(couponsQuery, queryParams);

    const coupons = couponsResult.rows.map(coupon => ({
      id: coupon.id,
      code: coupon.code,
      description: coupon.description,
      discountType: coupon.discount_type,
      discountValue: coupon.discount_value,
      minOrderAmount: coupon.min_order_amount,
      maxDiscountAmount: coupon.max_discount_amount,
      usageLimit: coupon.usage_limit,
      userUsageLimit: coupon.user_usage_limit || 'once_per_user',
      validFrom: coupon.valid_from,
      validUntil: coupon.valid_until,
      applicableEvents: coupon.applicable_events,
      isActive: coupon.is_active,
      createdAt: coupon.created_at,
      creator: {
        firstName: coupon.creator_first_name,
        lastName: coupon.creator_last_name
      },
      statistics: {
        usageCount: parseInt(coupon.usage_count),
        totalDiscount: parseFloat(coupon.total_discount) || 0
      }
    }));

    res.json({
      coupons,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalCoupons / limit),
        totalCoupons,
        hasNext: page < Math.ceil(totalCoupons / limit),
        hasPrev: page > 1
      }
    });
  } catch (error) {
    console.error('Get coupons error:', error);
    res.status(500).json({ message: 'Failed to fetch coupons' });
  }
});

// Update coupon
router.put('/:id', authenticateToken, requireAdminOrOrganizer, validateId, async (req, res) => {
  try {
    const couponId = req.params.id;
    const {
      description,
      discountType,
      discountValue,
      minOrderAmount,
      maxDiscountAmount,
      usageLimit,
      userUsageLimit,
      validFrom,
      validUntil,
      applicableEvents,
      isActive
    } = req.body;

    // Check if coupon exists and user has permission
    const existingCoupon = await query(
      'SELECT created_by FROM coupons WHERE id = $1',
      [couponId]
    );

    if (existingCoupon.rows.length === 0) {
      return res.status(404).json({ message: 'Coupon not found' });
    }

    // Only admin or creator can update
    if (req.user.role !== 'admin' && existingCoupon.rows[0].created_by !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to update this coupon' });
    }

    // Update coupon
    try {
      // Try with user_usage_limit column first
      await query(
        `UPDATE coupons SET 
          description = COALESCE($1, description),
          discount_type = COALESCE($2, discount_type),
          discount_value = COALESCE($3, discount_value),
          min_order_amount = COALESCE($4, min_order_amount),
          max_discount_amount = COALESCE($5, max_discount_amount),
          usage_limit = COALESCE($6, usage_limit),
          user_usage_limit = COALESCE($7, user_usage_limit),
          valid_from = COALESCE($8, valid_from),
          valid_until = COALESCE($9, valid_until),
          applicable_events = COALESCE($10, applicable_events),
          is_active = COALESCE($11, is_active),
          updated_at = CURRENT_TIMESTAMP
         WHERE id = $12`,
        [
          description, discountType, discountValue, minOrderAmount,
          maxDiscountAmount, usageLimit, userUsageLimit, validFrom, validUntil,
          applicableEvents, isActive, couponId
        ]
      );
    } catch (error) {
      // If column doesn't exist, try without user_usage_limit
      if (error.message.includes('user_usage_limit') || error.message.includes('column')) {
        console.log('user_usage_limit column not found, updating without it...');
        await query(
          `UPDATE coupons SET 
            description = COALESCE($1, description),
            discount_type = COALESCE($2, discount_type),
            discount_value = COALESCE($3, discount_value),
            min_order_amount = COALESCE($4, min_order_amount),
            max_discount_amount = COALESCE($5, max_discount_amount),
            usage_limit = COALESCE($6, usage_limit),
            valid_from = COALESCE($7, valid_from),
            valid_until = COALESCE($8, valid_until),
            applicable_events = COALESCE($9, applicable_events),
            is_active = COALESCE($10, is_active),
            updated_at = CURRENT_TIMESTAMP
           WHERE id = $11`,
          [
            description, discountType, discountValue, minOrderAmount,
            maxDiscountAmount, usageLimit, validFrom, validUntil,
            applicableEvents, isActive, couponId
          ]
        );
      } else {
        throw error;
      }
    }

    res.json({ message: 'Coupon updated successfully' });
  } catch (error) {
    console.error('Update coupon error:', error);
    res.status(500).json({ message: 'Failed to update coupon' });
  }
});

// Delete coupon
router.delete('/:id', authenticateToken, requireAdminOrOrganizer, validateId, async (req, res) => {
  try {
    const couponId = req.params.id;

    // Check if coupon exists and user has permission
    const existingCoupon = await query(
      'SELECT created_by FROM coupons WHERE id = $1',
      [couponId]
    );

    if (existingCoupon.rows.length === 0) {
      return res.status(404).json({ message: 'Coupon not found' });
    }

    // Only admin or creator can delete
    if (req.user.role !== 'admin' && existingCoupon.rows[0].created_by !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to delete this coupon' });
    }

    // Check if coupon has been used
    const usageResult = await query(
      'SELECT COUNT(*) as usage_count FROM coupon_usage WHERE coupon_id = $1',
      [couponId]
    );

    const usageCount = parseInt(usageResult.rows[0].usage_count);
    if (usageCount > 0) {
      return res.status(400).json({ 
        message: 'Cannot delete coupon that has been used. Deactivate it instead.' 
      });
    }

    // Delete coupon
    await query('DELETE FROM coupons WHERE id = $1', [couponId]);

    res.json({ message: 'Coupon deleted successfully' });
  } catch (error) {
    console.error('Delete coupon error:', error);
    res.status(500).json({ message: 'Failed to delete coupon' });
  }
});

module.exports = router;