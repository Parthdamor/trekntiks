const { query } = require('./config/database');

async function testSocialTables() {
  try {
    console.log('🔍 Testing social tables...\n');

    // Test 1: Check if wishlists table exists
    console.log('1. Checking wishlists table:');
    try {
      const wishlistResult = await query('SELECT COUNT(*) FROM wishlists');
      console.log(`   ✅ Wishlists table exists with ${wishlistResult.rows[0].count} records`);
    } catch (error) {
      console.log(`   ❌ Wishlists table error: ${error.message}`);
    }

    // Test 2: Check if follows table exists
    console.log('\n2. Checking follows table:');
    try {
      const followsResult = await query('SELECT COUNT(*) FROM follows');
      console.log(`   ✅ Follows table exists with ${followsResult.rows[0].count} records`);
    } catch (error) {
      console.log(`   ❌ Follows table error: ${error.message}`);
    }

    // Test 3: Check events table
    console.log('\n3. Checking events table:');
    try {
      const eventsResult = await query('SELECT COUNT(*) FROM events WHERE status = $1', ['active']);
      console.log(`   ✅ Events table has ${eventsResult.rows[0].count} active events`);
    } catch (error) {
      console.log(`   ❌ Events table error: ${error.message}`);
    }

    // Test 4: Check users table
    console.log('\n4. Checking users table:');
    try {
      const usersResult = await query('SELECT COUNT(*) FROM users');
      console.log(`   ✅ Users table has ${usersResult.rows[0].count} users`);
    } catch (error) {
      console.log(`   ❌ Users table error: ${error.message}`);
    }

    // Test 5: Try to create a test wishlist entry
    console.log('\n5. Testing wishlist insertion:');
    try {
      // Get first user and first event
      const userResult = await query('SELECT id FROM users LIMIT 1');
      const eventResult = await query('SELECT id FROM events WHERE status = $1 LIMIT 1', ['active']);
      
      if (userResult.rows.length > 0 && eventResult.rows.length > 0) {
        const userId = userResult.rows[0].id;
        const eventId = eventResult.rows[0].id;
        
        console.log(`   Testing with user ${userId} and event ${eventId}`);
        
        // Check if already exists
        const existingResult = await query(
          'SELECT id FROM wishlists WHERE user_id = $1 AND event_id = $2',
          [userId, eventId]
        );
        
        if (existingResult.rows.length > 0) {
          console.log(`   ✅ Test wishlist entry already exists`);
        } else {
          // Try to insert
          const insertResult = await query(
            'INSERT INTO wishlists (user_id, event_id) VALUES ($1, $2) RETURNING id',
            [userId, eventId]
          );
          console.log(`   ✅ Test wishlist entry created with ID: ${insertResult.rows[0].id}`);
          
          // Clean up
          await query('DELETE FROM wishlists WHERE id = $1', [insertResult.rows[0].id]);
          console.log(`   ✅ Test entry cleaned up`);
        }
      } else {
        console.log(`   ⚠️  No users or events found for testing`);
      }
    } catch (error) {
      console.log(`   ❌ Wishlist insertion test error: ${error.message}`);
    }

    console.log('\n✅ Social tables test completed!');
    
  } catch (error) {
    console.error('❌ Social tables test failed:', error);
  } finally {
    process.exit(0);
  }
}

testSocialTables();