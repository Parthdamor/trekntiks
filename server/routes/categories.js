const express = require('express');
const { query } = require('../config/database');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const { validateCategory, validateId } = require('../middleware/validation');

const router = express.Router();

// Get all categories
router.get('/', async (req, res) => {
  try {
    const result = await query(
      'SELECT id, name, description, icon, color, is_active, created_at FROM categories WHERE is_active = true ORDER BY name'
    );

    const categories = result.rows.map(category => ({
      id: category.id,
      name: category.name,
      description: category.description,
      icon: category.icon,
      color: category.color,
      isActive: category.is_active,
      createdAt: category.created_at
    }));

    res.json(categories);
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ message: 'Failed to fetch categories' });
  }
});

// Get category with event count
router.get('/with-counts', async (req, res) => {
  try {
    const result = await query(`
      SELECT c.id, c.name, c.description, c.icon, c.color, c.is_active, c.created_at,
             COUNT(e.id) as event_count
      FROM categories c
      LEFT JOIN events e ON c.id = e.category_id 
        AND e.status = 'active' 
        AND e.event_date > NOW()
      WHERE c.is_active = true
      GROUP BY c.id, c.name, c.description, c.icon, c.color, c.is_active, c.created_at
      ORDER BY c.name
    `);

    const categories = result.rows.map(category => ({
      id: category.id,
      name: category.name,
      description: category.description,
      icon: category.icon,
      color: category.color,
      isActive: category.is_active,
      createdAt: category.created_at,
      eventCount: parseInt(category.event_count)
    }));

    res.json(categories);
  } catch (error) {
    console.error('Get categories with counts error:', error);
    res.status(500).json({ message: 'Failed to fetch categories' });
  }
});

// Get single category
router.get('/:id', validateId, async (req, res) => {
  try {
    const categoryId = req.params.id;

    const result = await query(
      'SELECT id, name, description, icon, color, is_active, created_at FROM categories WHERE id = $1',
      [categoryId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Category not found' });
    }

    const category = result.rows[0];

    res.json({
      id: category.id,
      name: category.name,
      description: category.description,
      icon: category.icon,
      color: category.color,
      isActive: category.is_active,
      createdAt: category.created_at
    });
  } catch (error) {
    console.error('Get category error:', error);
    res.status(500).json({ message: 'Failed to fetch category' });
  }
});

// Create new category (Admin only)
router.post('/', authenticateToken, requireAdmin, validateCategory, async (req, res) => {
  try {
    const { name, description, icon, color } = req.body;

    // Check if category name already exists
    const existingCategory = await query(
      'SELECT id FROM categories WHERE name = $1',
      [name]
    );

    if (existingCategory.rows.length > 0) {
      return res.status(400).json({ message: 'Category with this name already exists' });
    }

    const result = await query(
      'INSERT INTO categories (name, description, icon, color) VALUES ($1, $2, $3, $4) RETURNING id',
      [name, description, icon, color]
    );

    const categoryId = result.rows[0].id;

    // Log admin action
    await query(
      'INSERT INTO admin_logs (admin_id, action, target_type, target_id, details) VALUES ($1, $2, $3, $4, $5)',
      [req.user.id, 'CREATE_CATEGORY', 'category', categoryId, { name }]
    );

    res.status(201).json({
      message: 'Category created successfully',
      categoryId
    });
  } catch (error) {
    console.error('Create category error:', error);
    res.status(500).json({ message: 'Failed to create category' });
  }
});

// Update category (Admin only)
router.put('/:id', authenticateToken, requireAdmin, validateId, validateCategory, async (req, res) => {
  try {
    const categoryId = req.params.id;
    const { name, description, icon, color, isActive } = req.body;

    // Check if category exists
    const existingCategory = await query(
      'SELECT name FROM categories WHERE id = $1',
      [categoryId]
    );

    if (existingCategory.rows.length === 0) {
      return res.status(404).json({ message: 'Category not found' });
    }

    // Check if new name conflicts with existing category (excluding current one)
    const nameConflict = await query(
      'SELECT id FROM categories WHERE name = $1 AND id != $2',
      [name, categoryId]
    );

    if (nameConflict.rows.length > 0) {
      return res.status(400).json({ message: 'Category with this name already exists' });
    }

    await query(
      'UPDATE categories SET name = $1, description = $2, icon = $3, color = $4, is_active = $5 WHERE id = $6',
      [name, description, icon, color, isActive !== undefined ? isActive : true, categoryId]
    );

    // Log admin action
    await query(
      'INSERT INTO admin_logs (admin_id, action, target_type, target_id, details) VALUES ($1, $2, $3, $4, $5)',
      [req.user.id, 'UPDATE_CATEGORY', 'category', categoryId, { name, oldName: existingCategory.rows[0].name }]
    );

    res.json({ message: 'Category updated successfully' });
  } catch (error) {
    console.error('Update category error:', error);
    res.status(500).json({ message: 'Failed to update category' });
  }
});

// Delete category (Admin only)
router.delete('/:id', authenticateToken, requireAdmin, validateId, async (req, res) => {
  try {
    const categoryId = req.params.id;

    // Check if category exists
    const existingCategory = await query(
      'SELECT name FROM categories WHERE id = $1',
      [categoryId]
    );

    if (existingCategory.rows.length === 0) {
      return res.status(404).json({ message: 'Category not found' });
    }

    // Check if category has any events
    const eventsResult = await query(
      'SELECT COUNT(*) as count FROM events WHERE category_id = $1',
      [categoryId]
    );

    const eventCount = parseInt(eventsResult.rows[0].count);
    if (eventCount > 0) {
      return res.status(400).json({ 
        message: 'Cannot delete category with existing events',
        eventCount
      });
    }

    // Delete category
    await query('DELETE FROM categories WHERE id = $1', [categoryId]);

    // Log admin action
    await query(
      'INSERT INTO admin_logs (admin_id, action, target_type, target_id, details) VALUES ($1, $2, $3, $4, $5)',
      [req.user.id, 'DELETE_CATEGORY', 'category', categoryId, { name: existingCategory.rows[0].name }]
    );

    res.json({ message: 'Category deleted successfully' });
  } catch (error) {
    console.error('Delete category error:', error);
    res.status(500).json({ message: 'Failed to delete category' });
  }
});

module.exports = router;