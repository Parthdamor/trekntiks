const { query } = require('./config/database');

async function addProfileColumns() {
  try {
    console.log('🔧 Adding missing profile columns to users table...\n');

    // Check existing columns
    const columnCheck = await query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'users' AND table_schema = 'public'
      ORDER BY ordinal_position
    `);
    
    const existingColumns = columnCheck.rows.map(row => row.column_name);
    console.log('📊 Current columns in users table:', existingColumns);

    // Add missing columns
    const columnsToAdd = [
      { name: 'address', type: 'TEXT', description: 'User address' },
      { name: 'bio', type: 'TEXT', description: 'User biography' },
      { name: 'date_of_birth', type: 'DATE', description: 'User date of birth' },
      { name: 'profile_picture', type: 'TEXT', description: 'Profile picture URL' }
    ];

    for (const column of columnsToAdd) {
      if (!existingColumns.includes(column.name)) {
        console.log(`➕ Adding column: ${column.name} (${column.type})`);
        try {
          await query(`ALTER TABLE users ADD COLUMN ${column.name} ${column.type}`);
          console.log(`✅ Added ${column.name} column successfully`);
        } catch (error) {
          console.log(`❌ Failed to add ${column.name}:`, error.message);
        }
      } else {
        console.log(`✅ Column ${column.name} already exists`);
      }
    }

    // Verify final structure
    console.log('\n📊 Final table structure:');
    const finalCheck = await query(`
      SELECT column_name, data_type, is_nullable 
      FROM information_schema.columns 
      WHERE table_name = 'users' AND table_schema = 'public'
      ORDER BY ordinal_position
    `);
    
    finalCheck.rows.forEach(col => {
      console.log(`   - ${col.column_name}: ${col.data_type} (nullable: ${col.is_nullable})`);
    });

    console.log('\n✅ Profile columns setup completed!');

  } catch (error) {
    console.error('❌ Error adding profile columns:', error);
    console.error('❌ Error details:', error.message);
  } finally {
    process.exit(0);
  }
}

// Run the migration
addProfileColumns();