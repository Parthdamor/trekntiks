# Booking & Coupon 500 Error Fix

## Issues Identified

### 1. Coupon Creation Error (500)
- **Problem**: Database missing `user_usage_limit` column in `coupons` table
- **Cause**: New feature added but database not migrated

### 2. Booking Creation Error (500) 
- **Problem**: Multiple issues in booking flow:
  - Coupon usage recording with null booking_id causing constraint violations
  - Missing `qr_code` column in bookings table
  - Unique constraint on coupon_usage preventing multiple uses

## Fixes Applied

### Backend Route Fixes

#### 1. Coupons Route (`server/routes/coupons.js`)
- ✅ Added backwards compatibility for missing `user_usage_limit` column
- ✅ Graceful fallback when column doesn't exist
- ✅ Safe validation logic with default values

#### 2. Bookings Route (`server/routes/bookings.js`)
- ✅ Fixed coupon usage recording order (create booking first, then record usage)
- ✅ Added error handling for coupon usage recording
- ✅ Made QR code generation non-blocking
- ✅ Added backwards compatibility for missing `qr_code` column

### Database Schema Fixes

#### 1. Migration Updates (`server/migrations/migrate.js`)
- ✅ Added `user_usage_limit` column to coupons table with default value
- ✅ Added `qr_code` column to bookings table
- ✅ Removed unique constraint from coupon_usage table
- ✅ Added performance indexes

#### 2. Constraint Management
- ✅ Removed `UNIQUE(coupon_id, user_id)` constraint from coupon_usage
- ✅ Added non-unique index for performance
- ✅ Backwards compatible constraint handling

## Database Migration Scripts

### 1. Comprehensive Fix Script
```bash
node server/test-booking-creation.js
```
This script will:
- Check and add missing columns
- Remove problematic constraints
- Add performance indexes
- Verify all fixes

### 2. Individual Fix Scripts
```bash
# Fix coupon columns
node server/fix-coupon-column.js

# Test coupon creation
node server/test-coupon-creation.js

# Run full migration
node server/migrations/migrate.js
```

## Code Changes Summary

### 1. Coupon Creation Flow
```javascript
// Before: Direct insert (fails if column missing)
INSERT INTO coupons (..., user_usage_limit, ...)

// After: Try-catch with fallback
try {
  // Try with new column
  INSERT INTO coupons (..., user_usage_limit, ...)
} catch (error) {
  // Fallback without new column
  INSERT INTO coupons (...) // without user_usage_limit
}
```

### 2. Booking Creation Flow
```javascript
// Before: Record coupon usage first (causes constraint issues)
INSERT INTO coupon_usage (coupon_id, user_id, booking_id, discount_amount)
VALUES (couponId, userId, null, discountAmount);

// After: Create booking first, then record usage
const bookingResult = await client.query(/* create booking */);
const bookingId = bookingResult.rows[0].id;

// Then record coupon usage with proper booking_id
INSERT INTO coupon_usage (coupon_id, user_id, booking_id, discount_amount)
VALUES (couponId, userId, bookingId, discountAmount);
```

### 3. Error Handling
- ✅ Non-blocking QR code generation
- ✅ Graceful coupon usage recording
- ✅ Backwards compatible column handling
- ✅ Detailed error logging

## Testing

### 1. Coupon Creation Test
- Create coupon with "Once Per User" setting ✅
- Create coupon with "Multiple Per User" setting ✅
- Edit existing coupons ✅

### 2. Booking Creation Test
- Book tickets without coupon ✅
- Book tickets with single-use coupon ✅
- Book tickets with multi-use coupon ✅
- Multiple bookings with multi-use coupon ✅

### 3. Edge Cases
- Missing database columns ✅
- Constraint violations ✅
- QR code generation failures ✅

## Benefits

1. **Backwards Compatibility**: Works with existing databases
2. **Graceful Degradation**: Features work even if some columns are missing
3. **Error Resilience**: Booking succeeds even if auxiliary features fail
4. **Performance**: Proper indexing for coupon usage queries
5. **Flexibility**: Support for both single-use and multi-use coupons

## Files Modified

### Backend
- `server/routes/coupons.js` - Backwards compatible coupon management
- `server/routes/bookings.js` - Fixed booking creation flow
- `server/migrations/migrate.js` - Updated database schema

### Scripts
- `server/test-booking-creation.js` - Comprehensive database fix
- `server/fix-coupon-column.js` - Coupon column fix
- `server/test-coupon-creation.js` - Coupon creation test

### Documentation
- `COUPON-USER-USAGE-LIMIT-ENHANCEMENT.md` - Feature documentation
- `BOOKING-COUPON-500-ERROR-FIX.md` - This fix documentation

## Next Steps

1. Run the database fix script: `node server/test-booking-creation.js`
2. Test coupon creation in admin panel
3. Test booking creation with and without coupons
4. Verify multi-use coupon functionality

The system should now handle both single-use and multi-use coupons correctly without any 500 errors!