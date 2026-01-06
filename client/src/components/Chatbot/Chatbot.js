import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Bot, User, Trash2, Zap, CheckCircle, Calendar, MapPin, Ticket } from 'lucide-react';
import { chatbotAPI } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { useQuery } from 'react-query';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const Chatbot = () => {
  const { user, isAuthenticated } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: isAuthenticated 
        ? `Hi ${user?.firstName}! I'm TrekNTiks Assistant. I can help you find events and guide you to book tickets. What are you looking for?`
        : "Hi! I'm TrekNTiks Assistant. I can help you find events and guide you to the booking page. What are you looking for?",
      sender: 'bot',
      timestamp: new Date(),
    },
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [sessionId] = useState(() => `session_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`);
  const messagesEndRef = useRef(null);

  // Get chatbot status and quick replies
  const { data: quickRepliesData } = useQuery(
    'chatbotQuickReplies',
    () => chatbotAPI.getQuickReplies(),
    {
      staleTime: 5 * 60 * 1000, // 5 minutes
    }
  );

  // Get AI status
  const { data: aiStatusData } = useQuery(
    'chatbotAIStatus',
    () => chatbotAPI.getAIStatus(),
    {
      refetchInterval: 30000, // Check every 30 seconds
      staleTime: 30000,
    }
  );

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Hide chatbot for admin and organizer users
  if (isAuthenticated && (user?.role === 'admin' || user?.role === 'organizer')) {
    return null;
  }

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;

    const userMessage = {
      id: Date.now(),
      text: inputMessage,
      sender: 'user',
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    const currentMessage = inputMessage;
    setInputMessage('');
    setIsTyping(true);

    try {
      const response = await chatbotAPI.sendMessage(currentMessage, sessionId);
      
      const botMessage = {
        id: Date.now() + 1,
        text: response.data.response || response.data.message,
        sender: 'bot',
        timestamp: new Date(),
        type: response.data.type,
        events: response.data.events,
        canBook: response.data.canBook,
        bookingSuccess: response.data.bookingSuccess,
        bookingData: response.data.bookingData,
      };
      
      setMessages(prev => [...prev, botMessage]);
      setIsTyping(false);

      // Show success toast for successful bookings
      if (response.data.bookingSuccess) {
        toast.success('🎉 Booking confirmed! Check your profile for details.');
      }

    } catch (error) {
      console.error('Chatbot error:', error);
      const errorMessage = {
        id: Date.now() + 1,
        text: "I'm experiencing some technical difficulties. Please try again in a moment.",
        sender: 'bot',
        timestamp: new Date(),
      };
      
      setMessages(prev => [...prev, errorMessage]);
      setIsTyping(false);
      toast.error('Failed to send message. Please try again.');
    }
  };

  const handleQuickBook = (event) => {
    // Always redirect to event details page for booking
    window.open(`/events/${event.id}`, '_blank');
  };



  const EventCard = ({ event }) => (
    <div className={`bg-white border border-gray-200 rounded-xl overflow-hidden shadow-lg mb-3 transform transition-all duration-300 hover:scale-105 hover:shadow-xl ${event.isCompleted ? 'opacity-60 grayscale' : ''}`}>
      {event.imageUrl && (
        <div className="relative overflow-hidden">
          <img 
            src={event.imageUrl} 
            alt={event.title}
            className="w-full h-32 object-cover transition-transform duration-300 hover:scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
          {event.isCompleted && (
            <div className="absolute top-2 right-2">
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-800/80 text-white">
                <svg className="h-3 w-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Completed
              </span>
            </div>
          )}
        </div>
      )}
      <div className="p-4">
        {/* Event Completed Badge for events without images */}
        {event.isCompleted && !event.imageUrl && (
          <div className="mb-3">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-200 text-gray-600">
              <svg className="h-3 w-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Event Completed
            </span>
          </div>
        )}
        
        <div className="flex items-center justify-between mb-3">
          <span 
            className="text-xs px-3 py-1 rounded-full font-medium shadow-sm"
            style={{
              backgroundColor: `${event.category?.color}20`,
              color: event.category?.color
            }}
          >
            {event.category?.name}
          </span>
          <span className={`text-lg font-bold px-2 py-1 rounded-lg ${event.isCompleted ? 'text-gray-500 bg-gray-100' : 'text-primary-600 bg-primary-50'}`}>
            ₹{event.price}
          </span>
        </div>
        
        <h4 className={`font-semibold mb-2 text-sm line-clamp-2 transition-colors ${event.isCompleted ? 'text-gray-600' : 'text-gray-900 hover:text-primary-600'}`}>
          {event.title}
        </h4>
        
        <div className="space-y-2 mb-4">
          <div className="flex items-center text-xs text-gray-600">
            <div className="w-5 h-5 bg-blue-100 rounded-full flex items-center justify-center mr-2">
              <Calendar className="h-3 w-3 text-blue-600" />
            </div>
            {format(new Date(event.eventDate), 'MMM dd, yyyy • h:mm a')}
          </div>
          <div className="flex items-center text-xs text-gray-600">
            <div className="w-5 h-5 bg-green-100 rounded-full flex items-center justify-center mr-2">
              <MapPin className="h-3 w-3 text-green-600" />
            </div>
            {event.venue?.name}, {event.venue?.city}
          </div>
          <div className="flex items-center text-xs text-gray-600">
            <div className="w-5 h-5 bg-orange-100 rounded-full flex items-center justify-center mr-2">
              <Ticket className="h-3 w-3 text-orange-600" />
            </div>
            {event.isCompleted ? 'Event completed' : `${event.availableTickets} tickets left`}
          </div>
        </div>

        {event.isCompleted ? (
          <button
            disabled
            className="w-full bg-gray-300 text-gray-500 text-sm py-3 px-4 rounded-lg font-medium cursor-not-allowed flex items-center justify-center space-x-2"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728L5.636 5.636m12.728 12.728L18.364 5.636" />
            </svg>
            <span>Booking Closed</span>
          </button>
        ) : (
          <button
            onClick={() => handleQuickBook(event)}
            className="w-full bg-gradient-to-r from-primary-600 to-primary-700 hover:from-primary-700 hover:to-primary-800 text-white text-sm py-3 px-4 rounded-lg transition-all duration-200 font-medium shadow-lg transform hover:scale-105 flex items-center justify-center space-x-2"
          >
            <Ticket className="h-4 w-4" />
            <span>Book Tickets</span>
          </button>
        )}
      </div>
    </div>
  );

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleQuickReply = (reply) => {
    setInputMessage(reply);
  };

  const handleClearConversation = async () => {
    try {
      await chatbotAPI.clearConversation(sessionId);
      setMessages([
        {
          id: Date.now(),
          text: isAuthenticated 
            ? `Hi ${user?.firstName}! I'm TrekNTiks Assistant. I can help you find events and guide you to book tickets. What are you looking for?`
            : "Hi! I'm TrekNTiks Assistant. I can help you find events and guide you to the booking page. What are you looking for?",
          sender: 'bot',
          timestamp: new Date(),
        },
      ]);
      toast.success('Conversation cleared');
    } catch (error) {
      console.error('Clear conversation error:', error);
      toast.error('Failed to clear conversation');
    }
  };

  const quickReplies = quickRepliesData?.data?.quickReplies || [
    'Show me concerts',
    'List comedy shows', 
    'Sports events',
    'All upcoming events',
    'Theater shows',
    'Music events'
  ];

  const aiStatus = aiStatusData?.data;

  return (
    <>
      {/* Chatbot Toggle Button */}
      <div className="fixed bottom-6 right-6 z-50">
        <div className="relative">
          {/* Pulse animation ring */}
          <div className="absolute inset-0 bg-primary-400 rounded-full animate-ping opacity-75"></div>
          <div className="absolute inset-0 bg-primary-500 rounded-full animate-pulse opacity-50"></div>
          
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="relative bg-gradient-to-r from-primary-600 to-primary-700 hover:from-primary-700 hover:to-primary-800 text-white rounded-full p-4 shadow-2xl transition-all duration-300 transform hover:scale-110 focus:outline-none focus:ring-4 focus:ring-primary-300 backdrop-blur-sm"
            aria-label="Open chat"
          >
            {isOpen ? (
              <X className="h-6 w-6 transition-transform duration-200" />
            ) : (
              <MessageCircle className="h-6 w-6 transition-transform duration-200" />
            )}
          </button>
          
          {/* Notification badge */}
          {!isOpen && (
            <div className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center animate-bounce">
              <span>!</span>
            </div>
          )}
        </div>
      </div>

      {/* Chatbot Window */}
      {isOpen && (
        <div className="fixed bottom-24 right-6 w-80 sm:w-96 h-[600px] bg-white rounded-2xl shadow-2xl border border-gray-200 z-50 flex flex-col animate-slide-up backdrop-blur-sm bg-white/95">
          {/* Header */}
          <div className="bg-gradient-to-r from-primary-600 via-primary-700 to-primary-800 text-white p-4 rounded-t-2xl flex items-center justify-between relative overflow-hidden">
            {/* Animated background */}
            <div className="absolute inset-0 bg-gradient-to-r from-primary-400/20 to-transparent animate-pulse"></div>
            <div className="relative z-10 flex items-center justify-between w-full">
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                    <Bot className="h-5 w-5 text-white" />
                  </div>
                  {aiStatus?.status === 'online' && (
                    <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full animate-ping"></div>
                  )}
                  {aiStatus?.status === 'online' && (
                    <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-400 rounded-full"></div>
                  )}
                </div>
                <div>
                  <h3 className="font-semibold flex items-center text-lg">
                    TrekNTiks Assistant
                    {aiStatus?.status === 'online' && (
                      <Zap className="h-4 w-4 ml-2 text-yellow-300 animate-pulse" title="AI Powered" />
                    )}
                  </h3>
                  <p className="text-sm text-white/80 flex items-center">
                    <div className="w-2 h-2 bg-green-400 rounded-full mr-2 animate-pulse"></div>
                    {aiStatus?.status === 'online' ? 'AI Online' : 'Online'} • Event Discovery & Booking
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={handleClearConversation}
                  className="text-white/70 hover:text-white transition-all duration-200 p-2 rounded-full hover:bg-white/10 transform hover:scale-110"
                  title="Clear conversation"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setIsOpen(false)}
                  className="text-white/70 hover:text-white transition-all duration-200 p-2 rounded-full hover:bg-white/10 transform hover:scale-110"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 chatbot-messages bg-gradient-to-b from-gray-50/50 to-white">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-xs lg:max-w-md px-4 py-3 rounded-2xl shadow-sm transform transition-all duration-300 hover:scale-105 ${
                    message.sender === 'user'
                      ? 'bg-gradient-to-r from-primary-600 to-primary-700 text-white shadow-lg'
                      : message.bookingSuccess
                      ? 'bg-gradient-to-r from-green-50 to-green-100 text-green-800 border border-green-200 shadow-md'
                      : 'bg-white text-gray-800 border border-gray-200 shadow-md'
                  }`}
                >
                  <div className="flex items-start space-x-2">
                    {message.sender === 'bot' && (
                      <div className="flex items-center">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center ${message.bookingSuccess ? 'bg-green-100' : 'bg-primary-100'}`}>
                          <Bot className={`h-3 w-3 ${message.bookingSuccess ? 'text-green-600' : 'text-primary-600'}`} />
                        </div>
                        {message.bookingSuccess && (
                          <CheckCircle className="h-4 w-4 text-green-600 ml-2 animate-bounce" />
                        )}
                      </div>
                    )}
                    {message.sender === 'user' && (
                      <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
                        <User className="h-3 w-3 text-white" />
                      </div>
                    )}
                    <div className="flex-1">
                      <div className="text-sm whitespace-pre-line">{message.text}</div>
                      
                      {/* Event Cards */}
                      {message.type === 'event_list' && message.events && (
                        <div className="mt-3 space-y-2 max-h-64 overflow-y-auto">
                          {message.events.map((event) => (
                            <EventCard 
                              key={event.id} 
                              event={event}
                            />
                          ))}
                        </div>
                      )}



                      {message.bookingData && (
                        <div className="mt-2 p-2 bg-white rounded border text-xs">
                          <div className="font-semibold text-green-700">Booking Confirmed!</div>
                          <div>Reference: {message.bookingData.bookingReference || message.bookingData.reference}</div>
                          <div>Event: {message.bookingData.eventTitle}</div>
                          <div>Tickets: {message.bookingData.quantity}</div>
                          <div>Total: ₹{message.bookingData.totalAmount}</div>
                        </div>
                      )}
                      <div className={`text-xs mt-1 ${
                        message.sender === 'user' ? 'text-primary-100' : 
                        message.bookingSuccess ? 'text-green-600' : 'text-gray-500'
                      }`}>
                        {formatTime(message.timestamp)}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {/* Typing Indicator */}
            {isTyping && (
              <div className="flex justify-start animate-fade-in">
                <div className="bg-white text-gray-800 px-4 py-3 rounded-2xl shadow-md border border-gray-200">
                  <div className="flex items-center space-x-3">
                    <div className="w-6 h-6 rounded-full bg-primary-100 flex items-center justify-center">
                      <Bot className="h-3 w-3 text-primary-600 animate-pulse" />
                    </div>
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-primary-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-primary-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-2 h-2 bg-primary-600 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                    <span className="text-xs text-gray-500 animate-pulse">AI is thinking...</span>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Replies */}
          {messages.length <= 2 && (
            <div className="px-4 pb-3 animate-fade-in">
              <p className="text-xs text-gray-500 mb-3 font-medium">✨ Quick replies:</p>
              <div className="flex flex-wrap gap-2">
                {quickReplies.slice(0, 3).map((reply, index) => (
                  <button
                    key={index}
                    onClick={() => handleQuickReply(reply)}
                    className="text-xs bg-gradient-to-r from-gray-100 to-gray-200 hover:from-primary-100 hover:to-primary-200 text-gray-700 hover:text-primary-700 px-3 py-2 rounded-full transition-all duration-200 transform hover:scale-105 shadow-sm"
                  >
                    {reply}
                  </button>
                ))}
              </div>
              <div className="mt-3 p-3 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl text-xs text-blue-700 border border-blue-200">
                <div className="flex items-center">
                  <span className="text-lg mr-2">💡</span>
                  <span>Click "Book Tickets" on any event to open the booking page!</span>
                </div>
              </div>
            </div>
          )}

          {/* Input */}
          <div className="p-4 border-t border-gray-200 bg-white rounded-b-2xl">
            <div className="flex space-x-3">
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Type your message..."
                className="flex-1 border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200 bg-gray-50 focus:bg-white shadow-sm"
                disabled={isTyping}
              />
              <button
                onClick={handleSendMessage}
                disabled={!inputMessage.trim() || isTyping}
                className="bg-gradient-to-r from-primary-600 to-primary-700 hover:from-primary-700 hover:to-primary-800 disabled:from-gray-300 disabled:to-gray-400 text-white p-3 rounded-xl transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500 transform hover:scale-105 disabled:transform-none shadow-lg"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Chatbot;