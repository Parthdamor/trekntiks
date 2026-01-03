const { query } = require('./config/database');

async function testEventsAPI() {
  try {
    console.log('🔍 Testing Events API...\n');

    // Test 1: Check if events exist in database
    console.log('1. Checking events in database:');
    const eventsResult = await query(`
      SELECT e.id, e.title, e.organizer_id, e.status, e.event_date, e.created_at,
             u.first_name, u.last_name, u.role
      FROM events e
      LEFT JOIN users u ON e.organizer_id = u.id
      ORDER BY e.created_at DESC
      LIMIT 10
    `);
    
    console.log(`   Found ${eventsResult.rows.length} events:`);
    eventsResult.rows.forEach(event => {
      console.log(`   - ${event.title} (ID: ${event.id}, Status: ${event.status}, Organizer: ${event.first_name} ${event.last_name})`);
    });

    // Test 2: Check users and their roles
    console.log('\n2. Checking users and roles:');
    const usersResult = await query(`
      SELECT id, first_name, last_name, email, role
      FROM users
      WHERE role IN ('admin', 'organizer')
      ORDER BY created_at DESC
      LIMIT 5
    `);
    
    console.log(`   Found ${usersResult.rows.length} admin/organizer users:`);
    usersResult.rows.forEach(user => {
      console.log(`   - ${user.first_name} ${user.last_name} (${user.email}) - Role: ${user.role}`);
    });

    // Test 3: Check categories
    console.log('\n3. Checking categories:');
    const categoriesResult = await query('SELECT id, name FROM categories ORDER BY name');
    console.log(`   Found ${categoriesResult.rows.length} categories:`);
    categoriesResult.rows.forEach(cat => {
      console.log(`   - ${cat.name} (ID: ${cat.id})`);
    });

    // Test 4: Check venues
    console.log('\n4. Checking venues:');
    const venuesResult = await query('SELECT id, name, city FROM venues ORDER BY name');
    console.log(`   Found ${venuesResult.rows.length} venues:`);
    venuesResult.rows.forEach(venue => {
      console.log(`   - ${venue.name}, ${venue.city} (ID: ${venue.id})`);
    });

    console.log('\n✅ Database test completed!');
    
  } catch (error) {
    console.error('❌ Database test failed:', error);
  } finally {
    process.exit(0);
  }
}

testEventsAPI();