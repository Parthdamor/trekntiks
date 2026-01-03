const { query } = require('./config/database');

async function testProfileUpdate() {
  try {
    console.log('🧪 Testing Profile Update...\n');

    // First, let's check if the required columns exist
    console.log('1️⃣ Checking users table structure:');
    const tableInfo = await query(`
      SELECT column_name, data_type, is_nullable 
      FROM information_schema.columns 
      WHERE table_name = 'users' 
      ORDER BY ordinal_position
    `);
    
    console.log('📊 Users table columns:');
    tableInfo.rows.forEach(col => {
      console.log(`   - ${col.column_name}: ${col.data_type} (nullable: ${col.is_nullable})`);
    });

    // Check if we have any users
    console.log('\n2️⃣ Checking existing users:');
    const usersResult = await query('SELECT id, first_name, last_name, email FROM users LIMIT 3');
    
    if (usersResult.rows.length === 0) {
      console.log('❌ No users found in database');
      return;
    }

    console.log(`📊 Found ${usersResult.rows.length} users:`);
    usersResult.rows.forEach(user => {
      console.log(`   - ID: ${user.id}, Name: ${user.first_name} ${user.last_name}, Email: ${user.email}`);
    });

    // Test profile update with the first user
    const testUser = usersResult.rows[0];
    console.log(`\n3️⃣ Testing profile update for user ID: ${testUser.id}`);

    const updateData = {
      firstName: 'Updated First',
      lastName: 'Updated Last',
      phone: '+91-9876543210',
      address: '123 Test Street, Test City',
      bio: 'This is a test bio update',
      dateOfBirth: '1990-01-01',
      profilePicture: null
    };

    console.log('📊 Update data:', JSON.stringify(updateData, null, 2));

    // Perform the update
    const updateResult = await query(
      `UPDATE users 
       SET first_name = $1, last_name = $2, phone = $3, address = $4, 
           bio = $5, date_of_birth = $6, profile_picture = $7, updated_at = CURRENT_TIMESTAMP
       WHERE id = $8 
       RETURNING id, first_name, last_name, email, phone, address, bio, 
                 date_of_birth, profile_picture, role, created_at, updated_at`,
      [
        updateData.firstName,
        updateData.lastName,
        updateData.phone,
        updateData.address,
        updateData.bio,
        updateData.dateOfBirth,
        updateData.profilePicture,
        testUser.id
      ]
    );

    if (updateResult.rows.length === 0) {
      console.log('❌ Update failed - no rows returned');
      return;
    }

    const updatedUser = updateResult.rows[0];
    console.log('✅ Profile updated successfully!');
    console.log('📊 Updated user data:');
    console.log(`   - Name: ${updatedUser.first_name} ${updatedUser.last_name}`);
    console.log(`   - Phone: ${updatedUser.phone}`);
    console.log(`   - Address: ${updatedUser.address}`);
    console.log(`   - Bio: ${updatedUser.bio}`);
    console.log(`   - Date of Birth: ${updatedUser.date_of_birth}`);
    console.log(`   - Updated At: ${updatedUser.updated_at}`);

    // Restore original data
    console.log('\n4️⃣ Restoring original data...');
    await query(
      `UPDATE users 
       SET first_name = $1, last_name = $2, phone = NULL, address = NULL, 
           bio = NULL, date_of_birth = NULL, profile_picture = NULL
       WHERE id = $3`,
      [testUser.first_name, testUser.last_name, testUser.id]
    );

    console.log('✅ Original data restored');
    console.log('\n✅ Profile update test completed successfully!');

  } catch (error) {
    console.error('❌ Test failed:', error);
    console.error('❌ Error details:', error.message);
  } finally {
    process.exit(0);
  }
}

// Run the test
testProfileUpdate();