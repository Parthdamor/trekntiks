# Coupon User Usage Limit Enhancement

## Overview
Enhanced the coupon system to allow admins to control whether users can use a coupon once or multiple times.

## Features Added

### 1. User Usage Limit Field
- Added `user_usage_limit` field to coupons table
- Two options available:
  - **Once Per User**: Each user can use the coupon only once (default behavior)
  - **Multiple Per User**: Users can use the coupon multiple times

### 2. Admin Interface Enhancement
- Added dropdown in coupon creation/edit form
- Clear labels and descriptions for each option
- Visual indicator in coupon list showing usage limit type

### 3. Backend Logic Updates
- Modified validation logic to respect user usage limit setting
- Removed unique constraint from coupon_usage table
- Added proper indexing for performance

## Database Changes

### Schema Updates
```sql
-- Added to coupons table
ALTER TABLE coupons 
ADD COLUMN user_usage_limit VARCHAR(20) DEFAULT 'once_per_user' 
CHECK (user_usage_limit IN ('once_per_user', 'multiple_per_user'));

-- Removed unique constraint from coupon_usage table
ALTER TABLE coupon_usage 
DROP CONSTRAINT coupon_usage_coupon_id_user_id_key;

-- Added index for performance
CREATE INDEX idx_coupon_usage_coupon_user 
ON coupon_usage(coupon_id, user_id);
```

## API Changes

### Create Coupon Endpoint
- Added `userUsageLimit` field to request body
- Defaults to 'once_per_user' if not specified

### Validate Coupon Endpoint
- Updated validation logic to check user usage limit
- Only prevents multiple uses if set to 'once_per_user'

### Get Coupons Endpoint
- Returns `userUsageLimit` field in response
- Backwards compatible with existing data

## Frontend Changes

### Admin Coupons Page
- Added "User Usage Limit" dropdown in create/edit form
- Added "User Limit" column in coupons table
- Visual badges showing usage limit type
- Helpful descriptions for each option

### Form Validation
- Required field with clear options
- Dynamic description based on selection
- Proper form state management

## Usage Examples

### Creating a Single-Use Coupon
```javascript
{
  code: "WELCOME10",
  discountType: "percentage",
  discountValue: 10,
  userUsageLimit: "once_per_user" // Default
}
```

### Creating a Multi-Use Coupon
```javascript
{
  code: "LOYALTY5",
  discountType: "percentage", 
  discountValue: 5,
  userUsageLimit: "multiple_per_user" // Allows multiple uses
}
```

## Benefits

1. **Flexibility**: Admins can create different types of coupons based on business needs
2. **Customer Loyalty**: Multi-use coupons can encourage repeat purchases
3. **Marketing Strategy**: Single-use coupons for new customer acquisition
4. **Better Control**: Fine-grained control over coupon usage patterns

## Migration Notes

- Existing coupons default to 'once_per_user' behavior
- No breaking changes to existing functionality
- Database migration handles schema updates automatically
- Backwards compatible with existing API clients

## Testing

To test the feature:
1. Create a coupon with "Multiple Per User" setting
2. Apply the coupon to a booking
3. Try to use the same coupon again with the same user
4. Verify it works for multi-use coupons and fails for single-use coupons

## Files Modified

### Backend
- `server/routes/coupons.js` - Updated API endpoints
- `server/migrations/migrate.js` - Database schema updates

### Frontend  
- `client/src/pages/Admin/Coupons.js` - Admin interface updates

### Documentation
- `COUPON-USER-USAGE-LIMIT-ENHANCEMENT.md` - This file