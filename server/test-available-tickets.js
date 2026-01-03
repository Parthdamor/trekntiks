const { query } = require('./config/database');

async function testAvailableTickets() {
  try {
    console.log('🎫 Testing Available Tickets...\n');

    // Get all events with their available tickets
    const eventsResult = await query(`
      SELECT 
        id, 
        title, 
        available_tickets, 
        total_tickets,
        price,
        status,
        event_date
      FROM events 
      WHERE status = 'active'
      ORDER BY created_at DESC
      LIMIT 10
    `);

    if (eventsResult.rows.length === 0) {
      console.log('❌ No active events found');
      return;
    }

    console.log('📊 Active Events and Available Tickets:\n');
    
    eventsResult.rows.forEach((event, index) => {
      console.log(`${index + 1}. Event: ${event.title}`);
      console.log(`   ID: ${event.id}`);
      console.log(`   Available Tickets: ${event.available_tickets}`);
      console.log(`   Total Tickets: ${event.total_tickets || 'Not set'}`);
      console.log(`   Price: $${event.price}`);
      console.log(`   Status: ${event.status}`);
      console.log(`   Event Date: ${event.event_date}`);
      console.log(`   Max Selectable: ${Math.min(50, event.available_tickets)}`);
      console.log('   ---');
    });

    // Check if any events have low ticket counts
    const lowTicketEvents = eventsResult.rows.filter(event => event.available_tickets <= 5);
    
    if (lowTicketEvents.length > 0) {
      console.log('\n⚠️  Events with Low Available Tickets (≤5):');
      lowTicketEvents.forEach(event => {
        console.log(`   - ${event.title}: ${event.available_tickets} tickets`);
      });
    }

    // Check if any events have 0 or 1 tickets (which would cause dropdown issue)
    const problematicEvents = eventsResult.rows.filter(event => event.available_tickets <= 1);
    
    if (problematicEvents.length > 0) {
      console.log('\n🚨 Events with ≤1 Available Tickets (Dropdown Issue):');
      problematicEvents.forEach(event => {
        console.log(`   - ${event.title}: ${event.available_tickets} tickets`);
        console.log(`     This would show only ${event.available_tickets} option(s) in dropdown`);
      });
    }

    // Update events with low tickets for testing
    console.log('\n🔧 Updating events with more tickets for testing...');
    
    for (const event of eventsResult.rows) {
      if (event.available_tickets < 10) {
        await query(
          'UPDATE events SET available_tickets = $1 WHERE id = $2',
          [100, event.id]
        );
        console.log(`   ✅ Updated "${event.title}" to have 100 available tickets`);
      }
    }

    console.log('\n✅ Test completed! Check the frontend now.');

  } catch (error) {
    console.error('❌ Test failed:', error);
  } finally {
    process.exit(0);
  }
}

testAvailableTickets();