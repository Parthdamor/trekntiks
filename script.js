// Sample event data
const events = [
    {
        id: 1,
        title: "Rock Concert - The Legends",
        category: "music",
        date: "2024-02-15",
        time: "8:00 PM",
        venue: "Madison Square Garden",
        price: "$75",
        description: "An electrifying rock concert featuring legendary artists.",
        icon: "fas fa-guitar"
    },
    {
        id: 2,
        title: "Comedy Night with John Doe",
        category: "comedy",
        date: "2024-02-20",
        time: "7:30 PM",
        venue: "Comedy Club Downtown",
        price: "$35",
        description: "Hilarious standup comedy show that will leave you in stitches.",
        icon: "fas fa-laugh"
    },
    {
        id: 3,
        title: "Basketball Championship",
        category: "sports",
        date: "2024-02-25",
        time: "6:00 PM",
        venue: "Sports Arena",
        price: "$120",
        description: "Thrilling basketball championship game.",
        icon: "fas fa-basketball-ball"
    },
    {
        id: 4,
        title: "Jazz Festival",
        category: "music",
        date: "2024-03-01",
        time: "5:00 PM",
        venue: "Central Park",
        price: "$45",
        description: "Smooth jazz performances by renowned artists.",
        icon: "fas fa-music"
    },
    {
        id: 5,
        title: "Shakespeare's Hamlet",
        category: "theater",
        date: "2024-03-05",
        time: "7:00 PM",
        venue: "Royal Theater",
        price: "$85",
        description: "Classic theatrical performance of Hamlet.",
        icon: "fas fa-theater-masks"
    },
    {
        id: 6,
        title: "Stand-up Comedy Special",
        category: "comedy",
        date: "2024-03-10",
        time: "8:30 PM",
        venue: "Laugh Factory",
        price: "$40",
        description: "Special comedy night featuring multiple comedians.",
        icon: "fas fa-microphone"
    }
];

// DOM elements
const eventsGrid = document.getElementById('eventsGrid');
const searchInput = document.getElementById('searchInput');
const categoryCards = document.querySelectorAll('.category-card');
const chatbotToggle = document.getElementById('chatbotToggle');
const chatbotWindow = document.getElementById('chatbotWindow');
const chatbotClose = document.getElementById('chatbotClose');
const chatbotInput = document.getElementById('chatbotInput');
const chatbotSend = document.getElementById('chatbotSend');
const chatbotMessages = document.getElementById('chatbotMessages');
const eventModal = document.getElementById('eventModal');
const modalClose = document.getElementById('modalClose');
const modalBody = document.getElementById('modalBody');

// Initialize the app
document.addEventListener('DOMContentLoaded', function() {
    displayEvents(events);
    setupEventListeners();
});

// Display events
function displayEvents(eventsToShow) {
    eventsGrid.innerHTML = '';
    
    eventsToShow.forEach(event => {
        const eventCard = createEventCard(event);
        eventsGrid.appendChild(eventCard);
    });
}

// Create event card
function createEventCard(event) {
    const card = document.createElement('div');
    card.className = 'event-card';
    card.innerHTML = `
        <div class="event-image">
            <i class="${event.icon}"></i>
        </div>
        <div class="event-info">
            <h3>${event.title}</h3>
            <div class="event-meta">
                <span><i class="fas fa-calendar"></i> ${formatDate(event.date)}</span>
                <span><i class="fas fa-clock"></i> ${event.time}</span>
            </div>
            <div class="event-meta">
                <span><i class="fas fa-map-marker-alt"></i> ${event.venue}</span>
            </div>
            <div class="event-price">${event.price}</div>
            <button class="book-btn" onclick="openEventModal(${event.id})">Book Now</button>
        </div>
    `;
    
    return card;
}

// Format date
function formatDate(dateString) {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-US', options);
}

// Setup event listeners
function setupEventListeners() {
    // Search functionality
    searchInput.addEventListener('input', handleSearch);
    
    // Category filtering
    categoryCards.forEach(card => {
        card.addEventListener('click', () => {
            const category = card.dataset.category;
            filterEventsByCategory(category);
        });
    });
    
    // Chatbot functionality
    chatbotToggle.addEventListener('click', toggleChatbot);
    chatbotClose.addEventListener('click', closeChatbot);
    chatbotSend.addEventListener('click', sendMessage);
    chatbotInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            sendMessage();
        }
    });
    
    // Modal functionality
    modalClose.addEventListener('click', closeModal);
    window.addEventListener('click', (e) => {
        if (e.target === eventModal) {
            closeModal();
        }
    });
    
    // Smooth scrolling for navigation
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// Search functionality
function handleSearch() {
    const searchTerm = searchInput.value.toLowerCase();
    const filteredEvents = events.filter(event => 
        event.title.toLowerCase().includes(searchTerm) ||
        event.venue.toLowerCase().includes(searchTerm) ||
        event.category.toLowerCase().includes(searchTerm)
    );
    displayEvents(filteredEvents);
}

// Filter events by category
function filterEventsByCategory(category) {
    const filteredEvents = events.filter(event => event.category === category);
    displayEvents(filteredEvents);
    
    // Scroll to events section
    document.getElementById('events').scrollIntoView({
        behavior: 'smooth'
    });
}

// Chatbot functionality
function toggleChatbot() {
    chatbotWindow.classList.toggle('active');
}

function closeChatbot() {
    chatbotWindow.classList.remove('active');
}

function sendMessage() {
    const message = chatbotInput.value.trim();
    if (message) {
        addMessage(message, 'user');
        chatbotInput.value = '';
        
        // Simulate bot response
        setTimeout(() => {
            const botResponse = generateBotResponse(message);
            addMessage(botResponse, 'bot');
        }, 1000);
    }
}

function addMessage(message, sender) {
    const messageDiv = document.createElement('div');
    messageDiv.className = sender === 'user' ? 'user-message' : 'bot-message';
    messageDiv.innerHTML = `<p>${message}</p>`;
    chatbotMessages.appendChild(messageDiv);
    chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
}

function generateBotResponse(userMessage) {
    const message = userMessage.toLowerCase();
    
    if (message.includes('concert') || message.includes('music')) {
        return "I found some great music events! We have rock concerts, jazz festivals, and more. Would you like me to show you our music events?";
    } else if (message.includes('comedy') || message.includes('standup')) {
        return "Our comedy shows are hilarious! We have standup specials and comedy nights. Check out our comedy section for the latest shows.";
    } else if (message.includes('sports') || message.includes('game')) {
        return "Sports fans love our events! We have basketball, football, and other exciting games. What sport are you interested in?";
    } else if (message.includes('theater') || message.includes('play')) {
        return "Our theater section has amazing plays and musicals. From Shakespeare to modern productions, there's something for everyone!";
    } else if (message.includes('book') || message.includes('ticket')) {
        return "Booking is easy! Just click on any event and hit 'Book Now'. You can pay securely and get instant confirmation.";
    } else if (message.includes('price') || message.includes('cost')) {
        return "Our events range from $35 to $120 depending on the venue and artist. Check individual events for specific pricing.";
    } else if (message.includes('hello') || message.includes('hi')) {
        return "Hello! I'm here to help you find and book amazing events. What type of event are you looking for?";
    } else {
        return "I'm here to help you with event bookings! You can ask me about concerts, comedy shows, sports events, theater performances, pricing, or booking process.";
    }
}

// Modal functionality
function openEventModal(eventId) {
    const event = events.find(e => e.id === eventId);
    if (event) {
        modalBody.innerHTML = `
            <h2>${event.title}</h2>
            <div class="modal-event-details">
                <div class="modal-event-image">
                    <i class="${event.icon}" style="font-size: 4rem; color: #ff6b6b;"></i>
                </div>
                <div class="modal-event-info">
                    <p><strong>Date:</strong> ${formatDate(event.date)}</p>
                    <p><strong>Time:</strong> ${event.time}</p>
                    <p><strong>Venue:</strong> ${event.venue}</p>
                    <p><strong>Price:</strong> ${event.price}</p>
                    <p><strong>Description:</strong> ${event.description}</p>
                </div>
                <div class="modal-booking">
                    <h3>Select Tickets</h3>
                    <div class="ticket-selector">
                        <label for="ticketQuantity">Number of tickets:</label>
                        <select id="ticketQuantity">
                            <option value="1">1 Ticket</option>
                            <option value="2">2 Tickets</option>
                            <option value="3">3 Tickets</option>
                            <option value="4">4 Tickets</option>
                            <option value="5">5 Tickets</option>
                        </select>
                    </div>
                    <button class="book-btn" onclick="processBooking(${event.id})" style="margin-top: 20px; width: 100%;">
                        Confirm Booking
                    </button>
                </div>
            </div>
        `;
        eventModal.style.display = 'block';
    }
}

function closeModal() {
    eventModal.style.display = 'none';
}

function processBooking(eventId) {
    const event = events.find(e => e.id === eventId);
    const quantity = document.getElementById('ticketQuantity').value;
    
    // Simulate booking process
    alert(`Booking confirmed! You've booked ${quantity} ticket(s) for "${event.title}". You'll receive a confirmation email shortly.`);
    closeModal();
}

// Mobile navigation toggle
const navToggle = document.querySelector('.nav-toggle');
const navMenu = document.querySelector('.nav-menu');

if (navToggle) {
    navToggle.addEventListener('click', () => {
        navMenu.classList.toggle('active');
    });
}