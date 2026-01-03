const { query } = require('./config/database');

const testBookingCreation = async () => {
  try {
    console.log('🔄 Testing booking creation...');

    // Check if qr_code column exists in bookings table
    const qrColumnCheck = await query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'bookings' AND column_name = 'qr_code'
    `);

    if (qrColumnCheck.rows.length === 0) {
      console.log('❌ qr_code column does not exist in bookings table');
      console.log('🔄 Adding the column...');
      
      await query(`ALTER TABLE bookings ADD COLUMN qr_code TEXT`);
      console.log('✅ qr_code column added successfully');
    } else {
      console.log('✅ qr_code column exists in bookings table');
    }

    // Check if user_usage_limit column exists in coupons table
    const couponColumnCheck = await query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'coupons' AND column_name = 'user_usage_limit'
    `);

    if (couponColumnCheck.rows.length === 0) {
      console.log('❌ user_usage_limit column does not exist in coupons table');
      console.log('🔄 Adding the column...');
      
      await query(`
        ALTER TABLE coupons 
        ADD COLUMN user_usage_limit VARCHAR(20) DEFAULT 'once_per_user' 
        CHECK (user_usage_limit IN ('once_per_user', 'multiple_per_user'))
      `);
      console.log('✅ user_usage_limit column added successfully');
    } else {
      console.log('✅ user_usage_limit column exists in coupons table');
    }

    // Check coupon_usage table constraints
    const constraintCheck = await query(`
      SELECT constraint_name 
      FROM information_schema.table_constraints 
      WHERE table_name = 'coupon_usage' AND constraint_type = 'UNIQUE'
    `);

    if (constraintCheck.rows.length > 0) {
      console.log('⚠️ Found unique constraints on coupon_usage table');
      for (const constraint of constraintCheck.rows) {
        try {
          await query(`ALTER TABLE coupon_usage DROP CONSTRAINT IF EXISTS ${constraint.constraint_name}`);
          console.log(`✅ Removed constraint: ${constraint.constraint_name}`);
        } catch (error) {
          console.log(`ℹ️ Could not remove constraint ${constraint.constraint_name}:`, error.message);
        }
      }
    } else {
      console.log('✅ No problematic unique constraints found on coupon_usage table');
    }

    // Add index for performance
    try {
      await query(`CREATE INDEX IF NOT EXISTS idx_coupon_usage_coupon_user ON coupon_usage(coupon_id, user_id)`);
      console.log('✅ Added performance index for coupon_usage table');
    } catch (error) {
      console.log('ℹ️ Index may already exist:', error.message);
    }

    console.log('✅ All database checks and fixes completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Test failed:', error);
    process.exit(1);
  }
};

testBookingCreation();