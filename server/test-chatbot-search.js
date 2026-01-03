const { query } = require('./config/database');

async function testChatbotSearch() {
  try {
    console.log('🔍 Testing chatbot event search...');
    
    // Test 1: Check all events
    console.log('\n1. Checking all events:');
    const allEvents = await query(`
      SELECT e.id, e.title, e.status, e.event_date,
             c.name as category_name
      FROM events e
      LEFT JOIN categories c ON e.category_id = c.id
      ORDER BY e.created_at DESC
      LIMIT 10
    `);
    
    console.log(`Found ${allEvents.rows.length} total events:`);
    allEvents.rows.forEach(event => {
      console.log(`- ${event.title} (${event.category_name}) - Status: ${event.status}`);
    });
    
    // Test 2: Check active events
    console.log('\n2. Checking active events:');
    const activeEvents = await query(`
      SELECT e.id, e.title, e.status, e.event_date,
             c.name as category_name
      FROM events e
      LEFT JOIN categories c ON e.category_id = c.id
      WHERE e.status = 'active'
      ORDER BY e.created_at DESC
      LIMIT 10
    `);
    
    console.log(`Found ${activeEvents.rows.length} active events:`);
    activeEvents.rows.forEach(event => {
      console.log(`- ${event.title} (${event.category_name})`);
    });
    
    // Test 3: Check music/concert events
    console.log('\n3. Checking music/concert events:');
    const musicEvents = await query(`
      SELECT e.id, e.title, e.status, e.event_date,
             c.name as category_name
      FROM events e
      LEFT JOIN categories c ON e.category_id = c.id
      WHERE e.status = 'active' AND c.name ILIKE '%music%'
      ORDER BY e.created_at DESC
      LIMIT 10
    `);
    
    console.log(`Found ${musicEvents.rows.length} music events:`);
    musicEvents.rows.forEach(event => {
      console.log(`- ${event.title} (${event.category_name})`);
    });
    
    // Test 4: Check categories
    console.log('\n4. Checking categories:');
    const categories = await query('SELECT id, name FROM categories ORDER BY name');
    console.log(`Found ${categories.rows.length} categories:`);
    categories.rows.forEach(cat => {
      console.log(`- ${cat.name} (ID: ${cat.id})`);
    });
    
    // Test 5: Simulate chatbot query
    console.log('\n5. Simulating chatbot query for concerts:');
    const chatbotQuery = `
      SELECT e.id, e.title, e.description, e.price, e.event_date, e.available_tickets, e.image_url,
             c.name as category_name, c.color as category_color,
             v.name as venue_name, v.city as venue_city,
             e.created_at, e.updated_at
      FROM events e
      LEFT JOIN categories c ON e.category_id = c.id
      LEFT JOIN venues v ON e.venue_id = v.id
      WHERE e.status = 'active' AND c.name ILIKE '%Music%'
      ORDER BY e.created_at DESC, e.event_date ASC 
      LIMIT 8
    `;
    
    const chatbotResult = await query(chatbotQuery);
    console.log(`Chatbot query found ${chatbotResult.rows.length} events:`);
    chatbotResult.rows.forEach(event => {
      console.log(`- ${event.title} (${event.category_name}) - ₹${event.price}`);
    });
    
  } catch (error) {
    console.error('❌ Test error:', error);
  }
}

testChatbotSearch();