const bcrypt = require('bcryptjs');
const { query } = require('../config/database');

const seedDatabase = async () => {
  try {
    console.log('🌱 Starting database seeding...');

    // Seed categories
    const categories = [
      { name: 'Music & Concerts', description: 'Live music performances, concerts, and festivals', icon: 'fas fa-music', color: '#ff6b6b' },
      { name: 'Sports & Games', description: 'Sporting events, tournaments, and competitions', icon: 'fas fa-futbol', color: '#4ecdc4' },
      { name: 'Comedy & Standup', description: 'Comedy shows, standup performances, and humor events', icon: 'fas fa-laugh', color: '#45b7d1' },
      { name: 'Theater & Arts', description: 'Theatrical performances, plays, and cultural events', icon: 'fas fa-theater-masks', color: '#96ceb4' },
      { name: 'Technology', description: 'Tech conferences, workshops, and seminars', icon: 'fas fa-laptop-code', color: '#feca57' },
      { name: 'Food & Drink', description: 'Food festivals, wine tastings, and culinary events', icon: 'fas fa-utensils', color: '#ff9ff3' }
    ];

    for (const category of categories) {
      await query(
        'INSERT INTO categories (name, description, icon, color) VALUES ($1, $2, $3, $4) ON CONFLICT (name) DO NOTHING',
        [category.name, category.description, category.icon, category.color]
      );
    }

    // Seed admin user
    const hashedPassword = await bcrypt.hash('admin123', 12);
    await query(
      `INSERT INTO users (email, password, first_name, last_name, role, is_verified) 
       VALUES ($1, $2, $3, $4, $5, $6) ON CONFLICT (email) DO NOTHING`,
      ['admin@eventhub.com', hashedPassword, 'Admin', 'User', 'admin', true]
    );

    // Seed organizer user
    const organizerPassword = await bcrypt.hash('organizer123', 12);
    await query(
      `INSERT INTO users (email, password, first_name, last_name, role, is_verified) 
       VALUES ($1, $2, $3, $4, $5, $6) ON CONFLICT (email) DO NOTHING`,
      ['organizer@eventhub.com', organizerPassword, 'Event', 'Organizer', 'organizer', true]
    );

    // Seed regular user
    const userPassword = await bcrypt.hash('user123', 12);
    await query(
      `INSERT INTO users (email, password, first_name, last_name, role, is_verified) 
       VALUES ($1, $2, $3, $4, $5, $6) ON CONFLICT (email) DO NOTHING`,
      ['user@eventhub.com', userPassword, 'John', 'Doe', 'user', true]
    );

    // Seed venues
    const venues = [
      {
        name: 'Madison Square Garden',
        address: '4 Pennsylvania Plaza',
        city: 'New York',
        state: 'NY',
        country: 'USA',
        postal_code: '10001',
        capacity: 20000,
        latitude: 40.7505,
        longitude: -73.9934,
        facilities: ['Parking', 'Concessions', 'Accessibility', 'VIP Lounges'],
        contact_email: 'info@msg.com',
        contact_phone: '+1-212-465-6741'
      },
      {
        name: 'Comedy Club Downtown',
        address: '123 Laugh Street',
        city: 'Los Angeles',
        state: 'CA',
        country: 'USA',
        postal_code: '90210',
        capacity: 300,
        latitude: 34.0522,
        longitude: -118.2437,
        facilities: ['Bar', 'Restaurant', 'Parking'],
        contact_email: 'bookings@comedyclub.com',
        contact_phone: '+1-323-555-0123'
      },
      {
        name: 'Royal Theater',
        address: '456 Culture Avenue',
        city: 'Chicago',
        state: 'IL',
        country: 'USA',
        postal_code: '60601',
        capacity: 1500,
        latitude: 41.8781,
        longitude: -87.6298,
        facilities: ['Coat Check', 'Bar', 'Accessibility', 'Orchestra Pit'],
        contact_email: 'info@royaltheater.com',
        contact_phone: '+1-312-555-0456'
      }
    ];

    for (const venue of venues) {
      await query(
        `INSERT INTO venues (name, address, city, state, country, postal_code, capacity, latitude, longitude, facilities, contact_email, contact_phone) 
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
        [venue.name, venue.address, venue.city, venue.state, venue.country, venue.postal_code, 
         venue.capacity, venue.latitude, venue.longitude, venue.facilities, venue.contact_email, venue.contact_phone]
      );
    }

    // Get IDs for seeding events
    const categoryResults = await query('SELECT id, name FROM categories');
    const venueResults = await query('SELECT id, name FROM venues');
    const organizerResult = await query('SELECT id FROM users WHERE role = $1 LIMIT 1', ['organizer']);

    const categoryMap = {};
    categoryResults.rows.forEach(cat => {
      categoryMap[cat.name] = cat.id;
    });

    const venueMap = {};
    venueResults.rows.forEach(venue => {
      venueMap[venue.name] = venue.id;
    });

    const organizerId = organizerResult.rows[0]?.id;

    // Seed events
    const events = [
      {
        title: 'Rock Legends Live Concert',
        description: 'An electrifying night of rock music featuring legendary artists and upcoming talents. Experience the power of live rock music in an unforgettable concert.',
        category: 'Music & Concerts',
        venue: 'Madison Square Garden',
        event_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
        end_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000 + 4 * 60 * 60 * 1000), // 4 hours later
        price: 75.00,
        total_tickets: 15000,
        available_tickets: 15000,
        image_url: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=800',
        is_featured: true,
        tags: ['rock', 'live music', 'concert', 'legends'],
        age_restriction: 16
      },
      {
        title: 'Comedy Night Extravaganza',
        description: 'Laugh until your sides hurt with our lineup of hilarious comedians. A night of pure entertainment and non-stop laughter.',
        category: 'Comedy & Standup',
        venue: 'Comedy Club Downtown',
        event_date: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
        end_date: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000 + 2 * 60 * 60 * 1000),
        price: 35.00,
        total_tickets: 250,
        available_tickets: 250,
        image_url: 'https://images.unsplash.com/photo-1527224857830-43a7acc85260?w=800',
        is_featured: true,
        tags: ['comedy', 'standup', 'humor', 'entertainment'],
        age_restriction: 18
      },
      {
        title: 'Shakespeare\'s Hamlet',
        description: 'A masterful performance of Shakespeare\'s timeless tragedy. Experience the depth and beauty of classical theater.',
        category: 'Theater & Arts',
        venue: 'Royal Theater',
        event_date: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
        end_date: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000 + 3 * 60 * 60 * 1000),
        price: 85.00,
        total_tickets: 1200,
        available_tickets: 1200,
        image_url: 'https://images.unsplash.com/photo-1507924538820-ede94a04019d?w=800',
        is_featured: false,
        tags: ['shakespeare', 'theater', 'drama', 'classic'],
        age_restriction: 0
      },
      {
        title: 'Jazz Festival 2024',
        description: 'Smooth jazz melodies under the stars. Join us for an evening of world-class jazz performances.',
        category: 'Music & Concerts',
        venue: 'Madison Square Garden',
        event_date: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
        end_date: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000 + 5 * 60 * 60 * 1000),
        price: 65.00,
        total_tickets: 8000,
        available_tickets: 8000,
        image_url: 'https://images.unsplash.com/photo-1415201364774-f6f0bb35f28f?w=800',
        is_featured: true,
        tags: ['jazz', 'festival', 'music', 'live'],
        age_restriction: 0
      },
      {
        title: 'Tech Conference 2024',
        description: 'Latest trends in technology, AI, and innovation. Network with industry leaders.',
        category: 'Technology',
        venue: 'Royal Theater',
        event_date: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
        end_date: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000 + 8 * 60 * 60 * 1000),
        price: 120.00,
        total_tickets: 500,
        available_tickets: 500,
        image_url: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800',
        is_featured: true,
        tags: ['technology', 'conference', 'AI', 'innovation'],
        age_restriction: 0
      },
      {
        title: 'Food & Wine Festival',
        description: 'Taste the finest cuisines and wines from around the world. A culinary adventure awaits!',
        category: 'Food & Drink',
        venue: 'Comedy Club Downtown',
        event_date: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000),
        end_date: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000 + 6 * 60 * 60 * 1000),
        price: 95.00,
        total_tickets: 200,
        available_tickets: 200,
        image_url: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800',
        is_featured: false,
        tags: ['food', 'wine', 'festival', 'culinary'],
        age_restriction: 21
      }
    ];

    for (const event of events) {
      if (organizerId && categoryMap[event.category] && venueMap[event.venue]) {
        await query(
          `INSERT INTO events (title, description, category_id, venue_id, organizer_id, event_date, end_date, price, total_tickets, available_tickets, image_url, is_featured, tags, age_restriction) 
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)`,
          [event.title, event.description, categoryMap[event.category], venueMap[event.venue], 
           organizerId, event.event_date, event.end_date, event.price, event.total_tickets, 
           event.available_tickets, event.image_url, event.is_featured, event.tags, event.age_restriction]
        );
      }
    }

    console.log('✅ Database seeding completed successfully!');
    console.log('📧 Admin login: admin@eventhub.com / admin123');
    console.log('📧 Organizer login: organizer@eventhub.com / organizer123');
    console.log('📧 User login: user@eventhub.com / user123');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
};

seedDatabase();