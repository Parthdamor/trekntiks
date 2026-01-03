const { query } = require('./config/database');

const addUserUsageLimitColumn = async () => {
  try {
    console.log('🔄 Adding user_usage_limit column to coupons table...');

    // Add user_usage_limit column to coupons table
    await query(`
      ALTER TABLE coupons 
      ADD COLUMN IF NOT EXISTS user_usage_limit VARCHAR(20) DEFAULT 'once_per_user' 
      CHECK (user_usage_limit IN ('once_per_user', 'multiple_per_user'))
    `);

    console.log('✅ Added user_usage_limit column to coupons table');

    // Drop the unique constraint on coupon_usage table to allow multiple uses per user
    try {
      await query(`
        ALTER TABLE coupon_usage 
        DROP CONSTRAINT IF EXISTS coupon_usage_coupon_id_user_id_key
      `);
      console.log('✅ Removed unique constraint from coupon_usage table');
    } catch (error) {
      console.log('ℹ️ Unique constraint may not exist:', error.message);
    }

    // Add a new index for better performance
    try {
      await query(`
        CREATE INDEX IF NOT EXISTS idx_coupon_usage_coupon_user 
        ON coupon_usage(coupon_id, user_id)
      `);
      console.log('✅ Added index for coupon_usage table');
    } catch (error) {
      console.log('ℹ️ Index may already exist:', error.message);
    }

    console.log('✅ Migration completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  }
};

addUserUsageLimitColumn();