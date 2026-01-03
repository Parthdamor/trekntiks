const { query } = require('../config/database');

const createTables = async () => {
  try {
    console.log('🔄 Starting database migration...');

    // Create users table
    await query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        first_name VARCHAR(100) NOT NULL,
        last_name VARCHAR(100) NOT NULL,
        phone VARCHAR(20),
        role VARCHAR(20) DEFAULT 'user' CHECK (role IN ('user', 'admin', 'organizer')),
        is_verified BOOLEAN DEFAULT false,
        profile_image VARCHAR(500),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Add new profile fields to users table if they don't exist
    try {
      await query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS address TEXT`);
      await query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS bio TEXT`);
      await query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS date_of_birth DATE`);
      await query(`ALTER TABLE users ADD COLUMN IF NOT EXISTS profile_picture TEXT`);
      console.log('✅ Added new profile fields to users table');
    } catch (error) {
      console.log('ℹ️ Profile fields may already exist:', error.message);
    }

    // Create categories table
    await query(`
      CREATE TABLE IF NOT EXISTS categories (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) UNIQUE NOT NULL,
        description TEXT,
        icon VARCHAR(100),
        color VARCHAR(7),
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create venues table
    await query(`
      CREATE TABLE IF NOT EXISTS venues (
        id SERIAL PRIMARY KEY,
        name VARCHAR(200) NOT NULL,
        address TEXT NOT NULL,
        city VARCHAR(100) NOT NULL,
        state VARCHAR(100),
        country VARCHAR(100) NOT NULL,
        postal_code VARCHAR(20),
        capacity INTEGER,
        latitude DECIMAL(10, 8),
        longitude DECIMAL(11, 8),
        facilities TEXT[],
        contact_email VARCHAR(255),
        contact_phone VARCHAR(20),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create events table
    await query(`
      CREATE TABLE IF NOT EXISTS events (
        id SERIAL PRIMARY KEY,
        title VARCHAR(300) NOT NULL,
        description TEXT,
        category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
        venue_id INTEGER REFERENCES venues(id) ON DELETE SET NULL,
        organizer_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        event_date TIMESTAMP NOT NULL,
        end_date TIMESTAMP,
        price DECIMAL(10, 2) NOT NULL,
        total_tickets INTEGER NOT NULL,
        available_tickets INTEGER NOT NULL,
        image_url VARCHAR(500),
        status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'cancelled', 'completed', 'draft')),
        is_featured BOOLEAN DEFAULT false,
        tags TEXT[],
        age_restriction INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create bookings table
    await query(`
      CREATE TABLE IF NOT EXISTS bookings (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        event_id INTEGER REFERENCES events(id) ON DELETE CASCADE,
        quantity INTEGER NOT NULL CHECK (quantity > 0),
        total_amount DECIMAL(10, 2) NOT NULL,
        booking_status VARCHAR(20) DEFAULT 'confirmed' CHECK (booking_status IN ('pending', 'confirmed', 'cancelled', 'refunded')),
        payment_status VARCHAR(20) DEFAULT 'pending' CHECK (payment_status IN ('pending', 'completed', 'failed', 'refunded')),
        payment_method VARCHAR(50),
        transaction_id VARCHAR(100),
        payment_details JSONB,
        booking_reference VARCHAR(50) UNIQUE NOT NULL,
        special_requests TEXT,
        qr_code TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Add qr_code column if it doesn't exist (for existing databases)
    try {
      await query(`ALTER TABLE bookings ADD COLUMN IF NOT EXISTS qr_code TEXT`);
      console.log('✅ Added qr_code column to bookings table');
    } catch (error) {
      console.log('ℹ️ qr_code column may already exist:', error.message);
    }

    // Create reviews table
    await query(`
      CREATE TABLE IF NOT EXISTS reviews (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        event_id INTEGER REFERENCES events(id) ON DELETE CASCADE,
        booking_id INTEGER REFERENCES bookings(id) ON DELETE CASCADE,
        rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
        comment TEXT,
        is_approved BOOLEAN DEFAULT false,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(user_id, event_id)
      )
    `);

    // Create notifications table
    await query(`
      CREATE TABLE IF NOT EXISTS notifications (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        title VARCHAR(200) NOT NULL,
        message TEXT NOT NULL,
        type VARCHAR(50) DEFAULT 'info',
        is_read BOOLEAN DEFAULT false,
        related_id INTEGER,
        related_type VARCHAR(50),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create admin_logs table
    await query(`
      CREATE TABLE IF NOT EXISTS admin_logs (
        id SERIAL PRIMARY KEY,
        admin_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
        action VARCHAR(100) NOT NULL,
        target_type VARCHAR(50),
        target_id INTEGER,
        details JSONB,
        ip_address INET,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create coupons table
    await query(`
      CREATE TABLE IF NOT EXISTS coupons (
        id SERIAL PRIMARY KEY,
        code VARCHAR(50) UNIQUE NOT NULL,
        description TEXT,
        discount_type VARCHAR(20) NOT NULL CHECK (discount_type IN ('percentage', 'fixed')),
        discount_value DECIMAL(10, 2) NOT NULL,
        min_order_amount DECIMAL(10, 2) DEFAULT 0,
        max_discount_amount DECIMAL(10, 2),
        usage_limit INTEGER,
        user_usage_limit VARCHAR(20) DEFAULT 'once_per_user' CHECK (user_usage_limit IN ('once_per_user', 'multiple_per_user')),
        valid_from TIMESTAMP,
        valid_until TIMESTAMP,
        applicable_events INTEGER[],
        is_active BOOLEAN DEFAULT true,
        created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Add user_usage_limit column if it doesn't exist (for existing databases)
    try {
      await query(`
        ALTER TABLE coupons 
        ADD COLUMN IF NOT EXISTS user_usage_limit VARCHAR(20) DEFAULT 'once_per_user' 
        CHECK (user_usage_limit IN ('once_per_user', 'multiple_per_user'))
      `);
      console.log('✅ Added user_usage_limit column to coupons table');
    } catch (error) {
      console.log('ℹ️ user_usage_limit column may already exist:', error.message);
    }

    // Create coupon_usage table
    await query(`
      CREATE TABLE IF NOT EXISTS coupon_usage (
        id SERIAL PRIMARY KEY,
        coupon_id INTEGER REFERENCES coupons(id) ON DELETE CASCADE,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        booking_id INTEGER REFERENCES bookings(id) ON DELETE CASCADE,
        discount_amount DECIMAL(10, 2) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Remove unique constraint if it exists (to allow multiple uses per user)
    try {
      await query(`ALTER TABLE coupon_usage DROP CONSTRAINT IF EXISTS coupon_usage_coupon_id_user_id_key`);
      console.log('✅ Removed unique constraint from coupon_usage table');
    } catch (error) {
      console.log('ℹ️ Unique constraint may not exist:', error.message);
    }

    // Add index for better performance
    try {
      await query(`CREATE INDEX IF NOT EXISTS idx_coupon_usage_coupon_user ON coupon_usage(coupon_id, user_id)`);
      console.log('✅ Added index for coupon_usage table');
    } catch (error) {
      console.log('ℹ️ Index may already exist:', error.message);
    }

    // Create wishlists table
    await query(`
      CREATE TABLE IF NOT EXISTS wishlists (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        event_id INTEGER REFERENCES events(id) ON DELETE CASCADE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(user_id, event_id)
      )
    `);

    // Create follows table
    await query(`
      CREATE TABLE IF NOT EXISTS follows (
        id SERIAL PRIMARY KEY,
        follower_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        following_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(follower_id, following_id),
        CHECK (follower_id != following_id)
      )
    `);

    // Create event_shares table (for analytics)
    await query(`
      CREATE TABLE IF NOT EXISTS event_shares (
        id SERIAL PRIMARY KEY,
        event_id INTEGER REFERENCES events(id) ON DELETE CASCADE,
        user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
        platform VARCHAR(50),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create ticket_scans table for tracking QR code scans
    await query(`
      CREATE TABLE IF NOT EXISTS ticket_scans (
        id SERIAL PRIMARY KEY,
        booking_id INTEGER NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
        scan_count INTEGER DEFAULT 1,
        first_scan_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        last_scan_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        scanned_by VARCHAR(255),
        scan_location VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(booking_id)
      )
    `);
    console.log('✅ Ticket scans table created for QR code tracking');

    // Create indexes for better performance
    await query(`CREATE INDEX IF NOT EXISTS idx_events_date ON events(event_date)`);
    await query(`CREATE INDEX IF NOT EXISTS idx_events_category ON events(category_id)`);
    await query(`CREATE INDEX IF NOT EXISTS idx_events_status ON events(status)`);
    await query(`CREATE INDEX IF NOT EXISTS idx_bookings_user ON bookings(user_id)`);
    await query(`CREATE INDEX IF NOT EXISTS idx_bookings_event ON bookings(event_id)`);
    await query(`CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings(booking_status)`);
    await query(`CREATE INDEX IF NOT EXISTS idx_users_email ON users(email)`);
    await query(`CREATE INDEX IF NOT EXISTS idx_users_role ON users(role)`);

    // Create triggers for updated_at timestamps
    await query(`
      CREATE OR REPLACE FUNCTION update_updated_at_column()
      RETURNS TRIGGER AS $$
      BEGIN
        NEW.updated_at = CURRENT_TIMESTAMP;
        RETURN NEW;
      END;
      $$ language 'plpgsql';
    `);

    await query(`
      DROP TRIGGER IF EXISTS update_users_updated_at ON users;
      CREATE TRIGGER update_users_updated_at 
        BEFORE UPDATE ON users 
        FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    `);

    await query(`
      DROP TRIGGER IF EXISTS update_events_updated_at ON events;
      CREATE TRIGGER update_events_updated_at 
        BEFORE UPDATE ON events 
        FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    `);

    await query(`
      DROP TRIGGER IF EXISTS update_bookings_updated_at ON bookings;
      CREATE TRIGGER update_bookings_updated_at 
        BEFORE UPDATE ON bookings 
        FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    `);

    console.log('✅ Database migration completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
};

createTables();