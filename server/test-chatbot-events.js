const { query } = require('./config/database');
const chatbotService = require('./services/chatbotService');

async function testChatbotEvents() {
  try {
    console.log('🧪 Testing Chatbot Event Detection...\n');

    // Test 1: Check all events in database
    console.log('1️⃣ Checking all events in database:');
    const allEventsResult = await query(`
      SELECT e.id, e.title, e.status, e.created_at, e.event_date,
             c.name as category_name
      FROM events e
      LEFT JOIN categories c ON e.category_id = c.id
      ORDER BY e.created_at DESC
      LIMIT 10
    `);
    
    console.log(`📊 Total events in database: ${allEventsResult.rows.length}`);
    allEventsResult.rows.forEach(event => {
      console.log(`   - ${event.title} (${event.category_name}) - Status: ${event.status} - Created: ${event.created_at}`);
    });

    // Test 2: Test chatbot event search
    console.log('\n2️⃣ Testing chatbot event search:');
    
    const testMessages = [
      'show all events',
      'list concerts',
      'new events',
      'latest events'
    ];

    for (const message of testMessages) {
      console.log(`\n🔍 Testing message: "${message}"`);
      const response = await chatbotService.processMessage(message, null, 'test-session');
      
      if (response.type === 'event_list') {
        console.log(`✅ Found ${response.events.length} events`);
        response.events.forEach(event => {
          console.log(`   - ${event.title} ($${event.price}) - ${event.category.name}`);
        });
      } else {
        console.log(`❌ No events returned. Response: ${response.message}`);
      }
    }

    // Test 3: Check active events specifically
    console.log('\n3️⃣ Checking active events:');
    const activeEventsResult = await query(`
      SELECT e.id, e.title, e.status, e.created_at, e.event_date,
             c.name as category_name
      FROM events e
      LEFT JOIN categories c ON e.category_id = c.id
      WHERE e.status = 'active'
      ORDER BY e.created_at DESC
    `);
    
    console.log(`📊 Active events: ${activeEventsResult.rows.length}`);
    activeEventsResult.rows.forEach(event => {
      console.log(`   - ${event.title} (${event.category_name}) - Created: ${event.created_at}`);
    });

    console.log('\n✅ Chatbot event test completed!');

  } catch (error) {
    console.error('❌ Test failed:', error);
  } finally {
    process.exit(0);
  }
}

// Run the test
testChatbotEvents();