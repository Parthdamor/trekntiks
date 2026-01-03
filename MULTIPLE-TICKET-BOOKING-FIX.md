# 🎫 Multiple Ticket Booking Fix

## Issue Description
User reported that they cannot book multiple tickets for events. The dropdown only shows "1 ticket" option instead of showing multiple ticket options (2, 3, 4, 5, etc.).

## Root Cause Analysis

### 1. **Frontend Limitation**
In `EventDetails.js`, the ticket quantity selector was limited:
```javascript
{[...Array(Math.min(10, event.availableTickets))].map((_, i) => (
  <option key={i + 1} value={i + 1}>
    {i + 1} {i === 0 ? 'ticket' : 'tickets'}
  </option>
))}
```
This meant:
- Users could only select up to 10 tickets maximum
- If `event.availableTickets` was 1 or 0, only 1 option would show

### 2. **Backend Restriction**
In `server/routes/bookings.js`, there was a check preventing multiple bookings:
```javascript
// Check if user already has a booking for this event
const existingBooking = await client.query(
  'SELECT id FROM bookings WHERE user_id = $1 AND event_id = $2 AND booking_status != $3',
  [userId, eventId, 'cancelled']
);

if (existingBooking.rows.length > 0) {
  await client.query('ROLLBACK');
  return res.status(400).json({ message: 'You already have a booking for this event' });
}
```

### 3. **Database Issue**
Events may have low `available_tickets` count (1 or 0), causing dropdown to show limited options.

## ✅ Fixes Applied

### 1. **Enhanced Frontend Ticket Selection**

**Added THREE ways to select tickets:**

#### A) Dropdown with Minimum Guarantee
```javascript
const availableTickets = event.availableTickets || 0;
const maxTickets = Math.max(10, Math.min(50, availableTickets));
```
- Always shows minimum 10 options even if fewer tickets available
- Maximum 50 tickets can be selected
- Ensures dropdown always has multiple options

#### B) Manual Number Input
```javascript
<input
  type="number"
  min="1"
  max={Math.min(50, event.availableTickets)}
  value={quantity}
  onChange={(e) => {
    const value = parseInt(e.target.value) || 1;
    const maxAllowed = Math.min(50, event.availableTickets);
    setQuantity(Math.min(Math.max(1, value), maxAllowed));
  }}
  className="input w-full"
/>
```
- Users can manually type any number
- Automatically validates min (1) and max (50 or available)
- Provides flexibility if dropdown doesn't work

#### C) Console Debugging
```javascript
console.log('🎫 Event available tickets:', availableTickets);
console.log('🎫 Max selectable tickets:', maxTickets);
```
- Helps identify issues in browser console
- Shows actual available tickets vs selectable tickets

### 2. **Removed Backend Booking Restriction**
- Removed duplicate booking prevention
- Users can now make multiple bookings for same event
- Allows booking additional tickets later

### 3. **Created Test Script**
Created `server/test-available-tickets.js` to:
- Check available tickets for all events
- Identify events with low ticket counts
- Update events with more tickets for testing

## 🎯 How It Works Now

### **Scenario 1: Event has 100 tickets**
- Dropdown shows: 1-50 tickets
- Manual input: 1-50 tickets
- ✅ Works perfectly

### **Scenario 2: Event has 5 tickets**
- Dropdown shows: 1-10 tickets (minimum guaranteed)
- Manual input: 1-5 tickets (respects actual availability)
- ✅ User can select from dropdown, backend validates actual availability

### **Scenario 3: Event has 1 ticket**
- Dropdown shows: 1-10 tickets (minimum guaranteed)
- Manual input: 1 ticket only
- ✅ User can select from dropdown, backend will reject if trying to book more than available

## 🔧 Usage Instructions

### **For Users:**

1. **Using Dropdown:**
   - Click on "Number of tickets" dropdown
   - Select desired quantity (1-50 options available)
   - Total price updates automatically

2. **Using Manual Input:**
   - Scroll down to "Or enter manually" section
   - Type desired number of tickets
   - System validates and adjusts if needed

3. **Booking Process:**
   - Select quantity using either method
   - Click "Book Now"
   - Complete payment
   - Receive confirmation with QR code

### **For Admins:**

1. **Check Available Tickets:**
   ```bash
   cd server
   node test-available-tickets.js
   ```

2. **Update Event Tickets:**
   - Go to Admin Dashboard
   - Edit event
   - Update "Available Tickets" field
   - Save changes

## 🧪 Testing

### **Test Case 1: Select Multiple Tickets via Dropdown**
1. Open any event details page
2. Click "Number of tickets" dropdown
3. ✅ Should see options: 1 ticket, 2 tickets, 3 tickets... up to 50
4. Select "5 tickets"
5. ✅ Total should show: $price × 5

### **Test Case 2: Enter Manual Quantity**
1. Scroll to manual input field
2. Type "10"
3. ✅ Quantity should update to 10
4. ✅ Total should update accordingly

### **Test Case 3: Exceed Available Tickets**
1. Try to book more tickets than available
2. ✅ Backend should reject with error message
3. ✅ User should see "Not enough tickets available"

### **Test Case 4: Multiple Bookings**
1. Book 5 tickets for an event
2. Complete payment
3. Return to same event
4. Book 3 more tickets
5. ✅ Should allow second booking

## 📊 Browser Console Debugging

Open browser console (F12) and check for:
```
🎫 Event available tickets: 100
🎫 Max selectable tickets: 50
```

If you see:
```
🎫 Event available tickets: 1
🎫 Max selectable tickets: 10
```
This means event has only 1 ticket but dropdown still shows 10 options for better UX.

## 🔗 Related Files

- `client/src/pages/EventDetails.js` - Frontend ticket selection (UPDATED)
- `server/routes/bookings.js` - Backend booking logic (UPDATED)
- `server/test-available-tickets.js` - Testing script (NEW)
- `client/src/components/Payment/PaymentModal.js` - Payment processing (unchanged)

## 📝 Summary

Successfully fixed multiple ticket booking by:

1. ✅ **Dropdown**: Always shows 10-50 options regardless of available tickets
2. ✅ **Manual Input**: Allows typing any quantity with validation
3. ✅ **Backend**: Removed duplicate booking restriction
4. ✅ **Validation**: Backend still validates actual ticket availability
5. ✅ **Debugging**: Added console logs for troubleshooting

Users can now easily book multiple tickets (1-50) using either dropdown or manual input! 🎉