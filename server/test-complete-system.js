const { query, pool } = require('./config/database');

async function testCompleteSystem() {
  console.log('\n🔍 ========== COMPLETE SYSTEM CHECK ==========\n');

  try {
    // 1. Test Database Connection
    console.log('1️⃣ Testing Database Connection...');
    const connectionTest = await query('SELECT NOW() as current_time, version() as pg_version');
    console.log('✅ Database Connected!');
    console.log('   Time:', connectionTest.rows[0].current_time);
    console.log('   PostgreSQL Version:', connectionTest.rows[0].pg_version.split(',')[0]);

    // 2. Check All Tables
    console.log('\n2️⃣ Checking Database Tables...');
    const tablesQuery = `
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name
    `;
    const tablesResult = await query(tablesQuery);
    console.log(`✅ Found ${tablesResult.rows.length} tables:`);
    tablesResult.rows.forEach(row => {
      console.log(`   - ${row.table_name}`);
    });

    // 3. Check Users
    console.log('\n3️⃣ Checking Users Table...');
    const usersResult = await query(`
      SELECT id, first_name, last_name, email, role, created_at 
      FROM users 
      ORDER BY created_at DESC 
      LIMIT 5
    `);
    console.log(`✅ Found ${usersResult.rows.length} users (showing last 5):`);
    usersResult.rows.forEach(user => {
      console.log(`   - ${user.first_name} ${user.last_name} (${user.email}) - Role: ${user.role}`);
    });

    // 4. Check Categories
    console.log('\n4️⃣ Checking Categories Table...');
    const categoriesResult = await query(`
      SELECT c.id, c.name, c.description, c.color, COUNT(e.id) as event_count
      FROM categories c
      LEFT JOIN events e ON c.id = e.category_id AND e.status = 'active'
      GROUP BY c.id, c.name, c.description, c.color
      ORDER BY c.name
    `);
    console.log(`✅ Found ${categoriesResult.rows.length} categories:`);
    categoriesResult.rows.forEach(cat => {
      console.log(`   - ${cat.name}: ${cat.event_count} events (Color: ${cat.color})`);
    });

    // 5. Check Venues
    console.log('\n5️⃣ Checking Venues Table...');
    const venuesResult = await query(`
      SELECT v.id, v.name, v.city, v.capacity, COUNT(e.id) as event_count
      FROM venues v
      LEFT JOIN events e ON v.id = e.venue_id AND e.status = 'active'
      GROUP BY v.id, v.name, v.city, v.capacity
      ORDER BY v.name
      LIMIT 10
    `);
    console.log(`✅ Found ${venuesResult.rows.length} venues (showing first 10):`);
    venuesResult.rows.forEach(venue => {
      console.log(`   - ${venue.name}, ${venue.city} (Capacity: ${venue.capacity}) - ${venue.event_count} events`);
    });

    // 6. Check Events
    console.log('\n6️⃣ Checking Events Table...');
    const eventsResult = await query(`
      SELECT 
        e.id, e.title, e.event_date, e.price, e.available_tickets, e.status,
        c.name as category_name,
        v.name as venue_name,
        u.first_name || ' ' || u.last_name as organizer_name
      FROM events e
      LEFT JOIN categories c ON e.category_id = c.id
      LEFT JOIN venues v ON e.venue_id = v.id
      LEFT JOIN users u ON e.organizer_id = u.id
      ORDER BY e.created_at DESC
      LIMIT 10
    `);
    console.log(`✅ Found ${eventsResult.rows.length} events (showing last 10):`);
    eventsResult.rows.forEach(event => {
      console.log(`   - ${event.title}`);
      console.log(`     Date: ${event.event_date}, Price: ₹${event.price}, Tickets: ${event.available_tickets}`);
      console.log(`     Category: ${event.category_name}, Venue: ${event.venue_name}`);
      console.log(`     Organizer: ${event.organizer_name}, Status: ${event.status}`);
    });

    // 7. Check Bookings
    console.log('\n7️⃣ Checking Bookings Table...');
    const bookingsResult = await query(`
      SELECT 
        b.id, b.booking_reference, b.booking_status, b.total_amount, b.quantity,
        e.title as event_title,
        u.first_name || ' ' || u.last_name as user_name
      FROM bookings b
      LEFT JOIN events e ON b.event_id = e.id
      LEFT JOIN users u ON b.user_id = u.id
      ORDER BY b.created_at DESC
      LIMIT 5
    `);
    console.log(`✅ Found ${bookingsResult.rows.length} bookings (showing last 5):`);
    bookingsResult.rows.forEach(booking => {
      console.log(`   - ${booking.booking_reference}: ${booking.event_title}`);
      console.log(`     User: ${booking.user_name}, Status: ${booking.booking_status}`);
      console.log(`     Amount: ₹${booking.total_amount}, Tickets: ${booking.quantity}`);
    });

    // 8. Check Reviews
    console.log('\n8️⃣ Checking Reviews Table...');
    const reviewsResult = await query(`
      SELECT COUNT(*) as total_reviews,
             AVG(rating) as avg_rating,
             COUNT(CASE WHEN is_approved = true THEN 1 END) as approved_reviews
      FROM reviews
    `);
    console.log(`✅ Reviews Statistics:`);
    console.log(`   - Total Reviews: ${reviewsResult.rows[0].total_reviews}`);
    console.log(`   - Average Rating: ${parseFloat(reviewsResult.rows[0].avg_rating || 0).toFixed(2)}`);
    console.log(`   - Approved Reviews: ${reviewsResult.rows[0].approved_reviews}`);

    // 9. Check Coupons
    console.log('\n9️⃣ Checking Coupons Table...');
    const couponsResult = await query(`
      SELECT code, discount_type, discount_value, usage_limit, times_used, is_active
      FROM coupons
      WHERE is_active = true
      ORDER BY created_at DESC
      LIMIT 5
    `);
    console.log(`✅ Found ${couponsResult.rows.length} active coupons (showing last 5):`);
    couponsResult.rows.forEach(coupon => {
      console.log(`   - ${coupon.code}: ${coupon.discount_value}${coupon.discount_type === 'percentage' ? '%' : '₹'} off`);
      console.log(`     Used: ${coupon.times_used}/${coupon.usage_limit || 'unlimited'}`);
    });

    // 10. Check Social Features
    console.log('\n🔟 Checking Social Features...');
    const wishlistResult = await query('SELECT COUNT(*) as count FROM wishlists');
    const followsResult = await query('SELECT COUNT(*) as count FROM follows');
    console.log(`✅ Social Statistics:`);
    console.log(`   - Total Wishlists: ${wishlistResult.rows[0].count}`);
    console.log(`   - Total Follows: ${followsResult.rows[0].count}`);

    // 11. Test API Endpoints Simulation
    console.log('\n1️⃣1️⃣ Testing Events API Query (Simulated)...');
    const apiTestQuery = `
      SELECT 
        e.id, e.title, e.description, e.event_date, e.price, 
        e.available_tickets, e.image_url, e.is_featured,
        c.name as category_name, c.color as category_color,
        v.name as venue_name, v.city as venue_city,
        COALESCE(AVG(r.rating), 0) as average_rating,
        COUNT(DISTINCT r.id) as review_count,
        COUNT(DISTINCT w.id) as wishlist_count
      FROM events e
      LEFT JOIN categories c ON e.category_id = c.id
      LEFT JOIN venues v ON e.venue_id = v.id
      LEFT JOIN reviews r ON e.id = r.event_id AND r.is_approved = true
      LEFT JOIN wishlists w ON e.id = w.event_id
      WHERE e.status = 'active' AND e.event_date > NOW()
      GROUP BY e.id, c.name, c.color, v.name, v.city
      ORDER BY e.is_featured DESC, e.event_date ASC
      LIMIT 5
    `;
    const apiTestResult = await query(apiTestQuery);
    console.log(`✅ API Test Query returned ${apiTestResult.rows.length} upcoming events:`);
    apiTestResult.rows.forEach(event => {
      console.log(`   - ${event.title} (${event.category_name})`);
      console.log(`     Rating: ${parseFloat(event.average_rating).toFixed(1)}/5, Wishlisted: ${event.wishlist_count} times`);
    });

    // 12. Database Health Check
    console.log('\n1️⃣2️⃣ Database Health Check...');
    const healthQuery = `
      SELECT 
        (SELECT COUNT(*) FROM users) as total_users,
        (SELECT COUNT(*) FROM events WHERE status = 'active') as active_events,
        (SELECT COUNT(*) FROM bookings WHERE booking_status = 'confirmed') as confirmed_bookings,
        (SELECT COUNT(*) FROM categories) as total_categories,
        (SELECT COUNT(*) FROM venues) as total_venues
    `;
    const healthResult = await query(healthQuery);
    const health = healthResult.rows[0];
    console.log('✅ System Health:');
    console.log(`   - Total Users: ${health.total_users}`);
    console.log(`   - Active Events: ${health.active_events}`);
    console.log(`   - Confirmed Bookings: ${health.confirmed_bookings}`);
    console.log(`   - Total Categories: ${health.total_categories}`);
    console.log(`   - Total Venues: ${health.total_venues}`);

    // Summary
    console.log('\n✅ ========== ALL CHECKS PASSED! ==========');
    console.log('🎉 Your EventHub system is working perfectly!\n');

    // Check for potential issues
    console.log('⚠️  Potential Issues Check:');
    let issuesFound = false;

    if (parseInt(health.total_users) === 0) {
      console.log('   ⚠️  No users found - You may need to register some users');
      issuesFound = true;
    }
    if (parseInt(health.active_events) === 0) {
      console.log('   ⚠️  No active events found - Create some events to display');
      issuesFound = true;
    }
    if (parseInt(health.total_categories) === 0) {
      console.log('   ⚠️  No categories found - Run seed script to add categories');
      issuesFound = true;
    }
    if (parseInt(health.total_venues) === 0) {
      console.log('   ⚠️  No venues found - Add some venues for events');
      issuesFound = true;
    }

    if (!issuesFound) {
      console.log('   ✅ No issues found - Everything looks good!');
    }

    console.log('\n💡 Next Steps:');
    console.log('   1. Start the server: npm start (in server folder)');
    console.log('   2. Start the client: npm start (in client folder)');
    console.log('   3. Open http://localhost:3000 in your browser');
    console.log('   4. Check browser console for any errors\n');

  } catch (error) {
    console.error('\n❌ ERROR OCCURRED:');
    console.error('   Message:', error.message);
    console.error('   Details:', error);
    console.log('\n💡 Troubleshooting:');
    console.log('   1. Make sure PostgreSQL is running');
    console.log('   2. Check your .env file configuration');
    console.log('   3. Verify database credentials');
    console.log('   4. Run: npm run setup-db (to create database)');
    console.log('   5. Run: node server/seeds/seed.js (to add sample data)\n');
  } finally {
    await pool.end();
    console.log('🔌 Database connection closed.\n');
  }
}

// Run the test
testCompleteSystem();
