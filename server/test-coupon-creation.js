const { query } = require('./config/database');

const testCouponCreation = async () => {
  try {
    console.log('🔄 Testing coupon creation...');

    // Check if user_usage_limit column exists
    const columnCheck = await query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'coupons' AND column_name = 'user_usage_limit'
    `);

    if (columnCheck.rows.length > 0) {
      console.log('✅ user_usage_limit column exists');
      
      // Test creating a coupon with the new column
      const testResult = await query(
        `INSERT INTO coupons (
          code, description, discount_type, discount_value, min_order_amount,
          max_discount_amount, usage_limit, user_usage_limit, valid_from, valid_until,
          applicable_events, is_active, created_by
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13) RETURNING id`,
        [
          'TEST123',
          'Test coupon',
          'percentage',
          10,
          0,
          null,
          null,
          'once_per_user',
          null,
          null,
          [],
          true,
          1
        ]
      );
      
      console.log('✅ Coupon created successfully with ID:', testResult.rows[0].id);
      
      // Clean up test coupon
      await query('DELETE FROM coupons WHERE code = $1', ['TEST123']);
      console.log('✅ Test coupon cleaned up');
      
    } else {
      console.log('❌ user_usage_limit column does not exist');
      console.log('🔄 Adding the column...');
      
      await query(`
        ALTER TABLE coupons 
        ADD COLUMN user_usage_limit VARCHAR(20) DEFAULT 'once_per_user' 
        CHECK (user_usage_limit IN ('once_per_user', 'multiple_per_user'))
      `);
      
      console.log('✅ user_usage_limit column added successfully');
    }

    console.log('✅ Test completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Test failed:', error);
    process.exit(1);
  }
};

testCouponCreation();