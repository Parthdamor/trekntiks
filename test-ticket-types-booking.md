# Test Ticket Types Booking Flow

## Quick Test Guide

### 1. Start the Application
```bash
# Terminal 1 - Start Server
start-server.bat

# Terminal 2 - Start Client
start-client.bat
```

### 2. Admin: Create Event with Ticket Types

1. **Login as Admin**
   - Email: `admin@eventhub.com`
   - Password: `admin123`

2. **Go to Admin Panel** → Events → "Add New Event"

3. **Fill Event Details**:
   - Title: "Test Concert"
   - Category: Music
   - Date: Future date
   - Venue: Any venue
   - Price: ₹500 (base price)

4. **Add Ticket Types** (in the Ticket Types section):
   - **General**: ₹500, 100 tickets
   - **VIP**: ₹1000, 50 tickets
   - **VVIP**: ₹2000, 20 tickets

5. **Click "Create Event"**

### 3. User: Book Tickets with Ticket Type

1. **Logout and Login as User**
   - Email: `user@eventhub.com`
   - Password: `user123`

2. **Go to Events** → Click on "Test Concert"

3. **Check Ticket Types Section**:
   - Should see 3 ticket types: General, VIP, VVIP
   - Each with price and availability
   - Each with colored badge

4. **Select VIP Ticket**:
   - Click on VIP ticket type card
   - Should highlight with blue border
   - Price should update to ₹1000

5. **Select Quantity**: 2 tickets

6. **Check Total**:
   - Should show: ₹1000 × 2 = ₹2000
   - Plus 2% processing fee

7. **Click "Book Now"**

8. **In Payment Modal**:
   - Order summary should show: "Test Concert (VIP)"
   - Price: ₹1000 × 2
   - Total with processing fee

9. **Complete Payment**:
   - Fill card details (any test data)
   - Click "Pay"

10. **Verify Success**:
    - Should see success message
    - Booking confirmed

### 4. Verify Database

**Check bookings table**:
```sql
SELECT 
  id, 
  booking_reference, 
  quantity, 
  total_amount, 
  ticket_type_id, 
  ticket_type_name 
FROM bookings 
ORDER BY created_at DESC 
LIMIT 1;
```

**Expected Result**:
- `ticket_type_id`: Should be the ID of VIP ticket type
- `ticket_type_name`: Should be "VIP"
- `total_amount`: Should be ₹2040 (₹2000 + ₹40 processing fee)

**Check ticket type availability**:
```sql
SELECT 
  name, 
  total_tickets, 
  available_tickets 
FROM ticket_types 
WHERE event_id = [your_event_id];
```

**Expected Result**:
- VIP: `available_tickets` should be 48 (50 - 2)

### 5. Test Edge Cases

#### A. Test Sold Out Ticket Type
1. Create event with ticket type having 0 available tickets
2. Try to select it
3. Should show "Sold Out" and be disabled

#### B. Test No Ticket Types
1. Create event without any ticket types
2. View event details
3. Should show "🎫 Standard pricing applies"
4. Should use event base price

#### C. Test Multiple Bookings
1. Book VIP tickets
2. Check availability decreases
3. Book more VIP tickets
4. Verify availability continues to decrease

---

## Expected Behavior

### ✅ What Should Work:

1. **Ticket Type Display**:
   - All ticket types show on event details
   - Each shows: name, price, availability, description, benefits
   - Color-coded badges
   - Sold out types are disabled

2. **Ticket Type Selection**:
   - Click to select
   - Selected type highlights with blue border
   - Price updates in sidebar
   - Total recalculates

3. **Payment Modal**:
   - Shows ticket type name in order summary
   - Uses ticket type price
   - Displays correctly formatted price

4. **Booking Creation**:
   - Saves ticket_type_id to database
   - Saves ticket_type_name to database
   - Uses correct price
   - Decrements ticket type availability
   - Decrements event availability

5. **Error Handling**:
   - Invalid ticket type → Error message
   - Sold out ticket type → Cannot select
   - Not enough tickets → Error message

---

## Troubleshooting

### Issue: Ticket types not showing
**Check**:
1. Are ticket types created in database?
   ```sql
   SELECT * FROM ticket_types WHERE event_id = [event_id];
   ```
2. Are they marked as `is_active = true`?
3. Check browser console for API errors

### Issue: Wrong price in payment
**Check**:
1. Is `selectedTicketType` passed to PaymentModal?
2. Check PaymentModal props in React DevTools
3. Verify `ticketPrice` calculation in PaymentModal

### Issue: Booking saves but ticket_type_id is null
**Check**:
1. Is `ticketTypeId` in bookingData object?
2. Check network tab → booking request payload
3. Verify backend extracts `ticketTypeId` from req.body

### Issue: Availability not decreasing
**Check**:
1. Backend updates both event and ticket_type tables
2. Check SQL queries in bookings.js
3. Verify transaction commits successfully

---

## Success Criteria

✅ Admin can create events with multiple ticket types
✅ User sees all ticket types on event details
✅ User can select different ticket types
✅ Price updates based on selection
✅ Payment modal shows ticket type
✅ Booking saves with ticket_type_id and ticket_type_name
✅ Availability decreases for both event and ticket type
✅ Proper error handling for edge cases
✅ Good UX when no ticket types exist

---

## Database Queries for Verification

### Check Recent Bookings with Ticket Types
```sql
SELECT 
  b.id,
  b.booking_reference,
  b.quantity,
  b.total_amount,
  b.ticket_type_id,
  b.ticket_type_name,
  e.title as event_title,
  tt.name as ticket_type_from_table,
  tt.price as ticket_type_price
FROM bookings b
JOIN events e ON b.event_id = e.id
LEFT JOIN ticket_types tt ON b.ticket_type_id = tt.id
ORDER BY b.created_at DESC
LIMIT 10;
```

### Check Ticket Type Availability
```sql
SELECT 
  e.title as event_title,
  tt.name as ticket_type,
  tt.price,
  tt.total_tickets,
  tt.available_tickets,
  (tt.total_tickets - tt.available_tickets) as sold
FROM ticket_types tt
JOIN events e ON tt.event_id = e.id
WHERE e.status = 'active'
ORDER BY e.created_at DESC, tt.sort_order;
```

### Check Event vs Ticket Type Availability
```sql
SELECT 
  e.id,
  e.title,
  e.available_tickets as event_available,
  SUM(tt.available_tickets) as total_ticket_types_available,
  COUNT(tt.id) as ticket_type_count
FROM events e
LEFT JOIN ticket_types tt ON e.id = tt.event_id AND tt.is_active = true
WHERE e.status = 'active'
GROUP BY e.id, e.title, e.available_tickets
ORDER BY e.created_at DESC;
```

---

## Notes

- The system now properly tracks ticket types throughout the entire booking flow
- Both event-level and ticket-type-level availability are maintained
- Users can book events with or without ticket types
- Proper fallback to event base price when no ticket types exist
- All edge cases are handled with appropriate error messages
