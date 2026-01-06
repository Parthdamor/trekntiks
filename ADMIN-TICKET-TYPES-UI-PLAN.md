# Admin Panel - Ticket Types UI Implementation Plan

## Current State
Admin can create events with:
- Title, Description
- Category, Venue
- **Price (₹)** - Single price field
- **Total Tickets** - Single quantity field
- Event Date, End Date
- Age Restriction, Image URL, Tags

## Required State
Admin should be able to add multiple ticket types:
- General (₹500, 200 tickets)
- VIP (₹2000, 50 tickets)
- VVIP (₹5000, 20 tickets)
- Early Bird (₹400, 100 tickets)
- Silver/Gold/Platinum

## UI Design

### Create Event Modal - Add Ticket Types Section

```
┌─────────────────────────────────────────────────────────┐
│ Create New Event                                    [X] │
├─────────────────────────────────────────────────────────┤
│                                                         │
│ Title: [Rock Concert 2026________________]             │
│ Description: [Amazing concert...________]              │
│ Category: [Music & Concerts ▼]  Venue: [Stadium ▼]    │
│                                                         │
│ ┌─────────────────────────────────────────────────┐   │
│ │ 🎫 Ticket Types                                 │   │
│ ├─────────────────────────────────────────────────┤   │
│ │                                                 │   │
│ │ ┌─ General Ticket ──────────────────────── [×] │   │
│ │ │ Price: ₹500    Quantity: 200              │   │
│ │ │ Benefits: Standard Entry, Basic Access    │   │
│ │ └───────────────────────────────────────────┘   │   │
│ │                                                 │   │
│ │ ┌─ VIP Ticket ──────────────────────────── [×] │   │
│ │ │ Price: ₹2000   Quantity: 50               │   │
│ │ │ Benefits: Priority Entry, Better Seating │   │
│ │ └───────────────────────────────────────────┘   │   │
│ │                                                 │   │
│ │ [+ Add Ticket Type ▼]                          │   │
│ │   ├─ General                                   │   │
│ │   ├─ VIP                                       │   │
│ │   ├─ VVIP                                      │   │
│ │   ├─ Early Bird                                │   │
│ │   ├─ Silver                                    │   │
│ │   ├─ Gold                                      │   │
│ │   └─ Platinum                                  │   │
│ └─────────────────────────────────────────────────┘   │
│                                                         │
│ Event Date: [06-01-2026 04:12 PM]                     │
│ Age Restriction: [0 (no restriction)]                 │
│                                                         │
│                    [Cancel]  [Create Event]            │
└─────────────────────────────────────────────────────────┘
```

## Implementation Steps

### 1. State Management
```javascript
const [ticketTypes, setTicketTypes] = useState([
  {
    id: Date.now(),
    name: 'General',
    description: 'Standard entry ticket',
    price: 500,
    total_tickets: 200,
    benefits: ['Standard Entry', 'Basic Access'],
    color: '#6B7280',
    sort_order: 1
  }
]);
```

### 2. Predefined Templates
```javascript
const TICKET_TYPE_TEMPLATES = {
  'General': {
    name: 'General',
    description: 'Standard entry ticket with basic access',
    benefits: ['Standard Entry', 'Basic Access'],
    color: '#6B7280',
    defaultPrice: 500,
    defaultQuantity: 200
  },
  'VIP': {
    name: 'VIP',
    description: 'VIP access with priority entry',
    benefits: ['Priority Entry', 'Better Seating', 'Separate Queue'],
    color: '#9333EA',
    defaultPrice: 2000,
    defaultQuantity: 50
  },
  'VVIP': {
    name: 'VVIP',
    description: 'Luxury experience with best amenities',
    benefits: ['Best Seats', 'Lounge Access', 'Meet & Greet', 'Special Treatment'],
    color: '#DC2626',
    defaultPrice: 5000,
    defaultQuantity: 20
  },
  'Early Bird': {
    name: 'Early Bird',
    description: 'Discounted early booking offer',
    benefits: ['Discounted Price', 'Same as General'],
    color: '#10B981',
    defaultPrice: 400,
    defaultQuantity: 100
  },
  'Silver': {
    name: 'Silver',
    description: 'Entry tier ticket',
    benefits: ['Standard Seating'],
    color: '#94A3B8',
    defaultPrice: 500,
    defaultQuantity: 150
  },
  'Gold': {
    name: 'Gold',
    description: 'Mid-tier premium ticket',
    benefits: ['Better Seating', 'Priority Entry'],
    color: '#F59E0B',
    defaultPrice: 1000,
    defaultQuantity: 75
  },
  'Platinum': {
    name: 'Platinum',
    description: 'Top-tier premium experience',
    benefits: ['Best Seating', 'VIP Lounge', 'Priority Services'],
    color: '#E5E7EB',
    defaultPrice: 2500,
    defaultQuantity: 30
  }
};
```

### 3. Add Ticket Type Function
```javascript
const addTicketType = (templateName) => {
  const template = TICKET_TYPE_TEMPLATES[templateName];
  const newTicketType = {
    id: Date.now(),
    ...template,
    price: template.defaultPrice,
    total_tickets: template.defaultQuantity
  };
  setTicketTypes([...ticketTypes, newTicketType]);
};
```

### 4. Remove Ticket Type
```javascript
const removeTicketType = (id) => {
  setTicketTypes(ticketTypes.filter(tt => tt.id !== id));
};
```

### 5. Update Ticket Type
```javascript
const updateTicketType = (id, field, value) => {
  setTicketTypes(ticketTypes.map(tt => 
    tt.id === id ? { ...tt, [field]: value } : tt
  ));
};
```

### 6. Form Submission
```javascript
const onSubmit = async (data) => {
  // Create event first
  const eventResponse = await eventsAPI.createEvent({
    ...data,
    price: ticketTypes[0]?.price || 0, // Use first ticket type price
    total_tickets: ticketTypes.reduce((sum, tt) => sum + tt.total_tickets, 0)
  });
  
  const eventId = eventResponse.data.event.id;
  
  // Create ticket types
  for (const ticketType of ticketTypes) {
    await ticketTypesAPI.createTicketType(eventId, {
      name: ticketType.name,
      description: ticketType.description,
      price: ticketType.price,
      total_tickets: ticketType.total_tickets,
      benefits: ticketType.benefits,
      color: ticketType.color,
      sort_order: ticketType.sort_order
    });
  }
};
```

## UI Components Needed

### 1. TicketTypeCard Component
```jsx
<div className="border rounded-lg p-4 mb-3">
  <div className="flex justify-between items-start mb-2">
    <div className="flex items-center gap-2">
      <div 
        className="w-4 h-4 rounded-full" 
        style={{ backgroundColor: ticketType.color }}
      />
      <h4 className="font-semibold">{ticketType.name}</h4>
    </div>
    <button onClick={() => removeTicketType(ticketType.id)}>
      <X className="h-4 w-4" />
    </button>
  </div>
  
  <div className="grid grid-cols-2 gap-3">
    <div>
      <label>Price (₹)</label>
      <input 
        type="number"
        value={ticketType.price}
        onChange={(e) => updateTicketType(ticketType.id, 'price', e.target.value)}
      />
    </div>
    <div>
      <label>Quantity</label>
      <input 
        type="number"
        value={ticketType.total_tickets}
        onChange={(e) => updateTicketType(ticketType.id, 'total_tickets', e.target.value)}
      />
    </div>
  </div>
  
  <div className="mt-2">
    <label>Benefits</label>
    <div className="flex flex-wrap gap-1">
      {ticketType.benefits.map(benefit => (
        <span className="px-2 py-1 bg-gray-100 rounded text-xs">
          {benefit}
        </span>
      ))}
    </div>
  </div>
</div>
```

### 2. AddTicketTypeDropdown Component
```jsx
<div className="relative">
  <button 
    onClick={() => setShowDropdown(!showDropdown)}
    className="btn btn-outline w-full"
  >
    <Plus className="h-4 w-4 mr-2" />
    Add Ticket Type
  </button>
  
  {showDropdown && (
    <div className="absolute z-10 mt-2 w-full bg-white border rounded-lg shadow-lg">
      {Object.keys(TICKET_TYPE_TEMPLATES).map(templateName => (
        <button
          key={templateName}
          onClick={() => {
            addTicketType(templateName);
            setShowDropdown(false);
          }}
          className="w-full text-left px-4 py-2 hover:bg-gray-50"
        >
          <div className="flex items-center gap-2">
            <div 
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: TICKET_TYPE_TEMPLATES[templateName].color }}
            />
            <span>{templateName}</span>
          </div>
        </button>
      ))}
    </div>
  )}
</div>
```

## Files to Modify

1. `client/src/pages/Admin/Events.js` - Add ticket types section
2. `client/src/components/Admin/TicketTypeCard.js` - New component
3. `client/src/services/api.js` - Already has ticketTypesAPI ✅

## Benefits

- ✅ Admin can create multiple ticket types in one go
- ✅ Predefined templates for quick setup
- ✅ Visual color coding
- ✅ Easy to add/remove ticket types
- ✅ Clear pricing structure
- ✅ Benefits displayed clearly

## Next Steps

1. Implement ticket types state management
2. Create TicketTypeCard component
3. Add ticket types section to create event modal
4. Update form submission to create ticket types
5. Test complete flow

---

**Status**: Plan Ready
**Next**: Implementation
**Time**: 30-45 minutes for complete UI
