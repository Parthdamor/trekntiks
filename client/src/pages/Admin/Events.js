import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { useForm } from 'react-hook-form';
import { Plus, Edit, Trash2, Eye, Calendar, MapPin } from 'lucide-react';
import { eventsAPI, categoriesAPI, venuesAPI, ticketTypesAPI } from '../../services/api';
import LoadingSpinner from '../../components/UI/LoadingSpinner';
import Price from '../../components/Currency/Price';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import TicketTypeCard from '../../components/Admin/TicketTypeCard';
import EventTicketTypesCell from '../../components/Admin/EventTicketTypesCell';

// Predefined ticket type templates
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
    description: 'VIP access with priority entry and better seating',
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
    description: 'Discounted early booking offer - Limited time',
    benefits: ['Discounted Price', 'Same as General'],
    color: '#10B981',
    defaultPrice: 400,
    defaultQuantity: 100
  },
  'Silver': {
    name: 'Silver',
    description: 'Entry tier ticket with standard seating',
    benefits: ['Standard Seating', 'Basic Access'],
    color: '#94A3B8',
    defaultPrice: 500,
    defaultQuantity: 150
  },
  'Gold': {
    name: 'Gold',
    description: 'Mid-tier premium ticket with better benefits',
    benefits: ['Better Seating', 'Priority Entry', 'Premium Access'],
    color: '#F59E0B',
    defaultPrice: 1000,
    defaultQuantity: 75
  },
  'Platinum': {
    name: 'Platinum',
    description: 'Top-tier premium experience with best seats',
    benefits: ['Best Seating', 'VIP Lounge', 'Priority Services', 'Exclusive Access'],
    color: '#E5E7EB',
    defaultPrice: 2500,
    defaultQuantity: 30
  }
};

const Events = () => {
  const queryClient = useQueryClient();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [ticketTypes, setTicketTypes] = useState([
    {
      id: Date.now(),
      name: 'General',
      description: 'Standard entry ticket with basic access',
      price: 500,
      total_tickets: 200,
      benefits: ['Standard Entry', 'Basic Access'],
      color: '#6B7280',
      sort_order: 1
    }
  ]);
  const [showTicketTypeDropdown, setShowTicketTypeDropdown] = useState(false);

  // Fetch events with auto-refresh
  const { data: eventsData, isLoading: eventsLoading, error: eventsError, refetch } = useQuery(
    ['adminEvents', currentPage],
    async () => {
      console.log('🔍 Fetching admin events - page:', currentPage);
      const result = await eventsAPI.getEvents({ page: currentPage, limit: 10, upcoming: false });
      console.log('📊 Admin events result:', result.data);
      return result;
    },
    {
      keepPreviousData: true,
      refetchInterval: 5000, // Auto-refresh every 5 seconds
      refetchIntervalInBackground: false,
    }
  );

  // Fetch categories for dropdown
  const { data: categoriesData } = useQuery(
    'categories',
    () => categoriesAPI.getCategories()
  );

  // Fetch venues for dropdown
  const { data: venuesData } = useQuery(
    'venues',
    () => venuesAPI.getVenues({ limit: 100 }),
    {
      onError: (error) => {
        console.warn('Failed to fetch venues:', error);
      }
    }
  );

  // Create event mutation
  const createEventMutation = useMutation(
    async (eventData) => {
      try {
        console.log('🔍 Creating event with data:', eventData);
        
        // Create event first
        const eventResponse = await eventsAPI.createEvent(eventData);
        console.log('✅ Event created:', eventResponse.data);
        
        const eventId = eventResponse.data.eventId;
        
        if (!eventId) {
          throw new Error('Event ID not received from server');
        }
        
        console.log('🎫 Creating ticket types for event:', eventId);
        
        // Create ticket types
        let successCount = 0;
        for (const ticketType of ticketTypes) {
          try {
            await ticketTypesAPI.createTicketType(eventId, {
              name: ticketType.name,
              description: ticketType.description,
              price: ticketType.price,
              total_tickets: ticketType.total_tickets,
              benefits: ticketType.benefits,
              color: ticketType.color,
              sort_order: ticketType.sort_order || 1
            });
            successCount++;
            console.log(`✅ Ticket type created: ${ticketType.name}`);
          } catch (ticketError) {
            console.error(`❌ Failed to create ticket type ${ticketType.name}:`, ticketError);
            throw new Error(`Failed to create ${ticketType.name} ticket type: ${ticketError.response?.data?.message || ticketError.message}`);
          }
        }
        
        console.log(`✅ All ${successCount} ticket types created successfully`);
        return eventResponse;
      } catch (error) {
        console.error('❌ Create event mutation error:', error);
        throw error;
      }
    },
    {
      onSuccess: (response) => {
        console.log('✅ Event created successfully:', response);
        toast.success('Event created successfully with ticket types!');
        setShowCreateModal(false);
        
        // Reset to first page first
        setCurrentPage(1);
        
        // Invalidate all relevant queries to refresh data
        queryClient.invalidateQueries(['adminEvents']);
        queryClient.invalidateQueries(['events']);
        queryClient.invalidateQueries(['organizerEvents']);
        
        // Invalidate ticket types queries for the new event
        const eventId = response.data?.eventId;
        if (eventId) {
          queryClient.invalidateQueries(['eventTicketTypes', eventId]);
          queryClient.invalidateQueries(['ticketTypes', eventId]);
        }
        
        // Invalidate all ticket types queries to be safe
        queryClient.invalidateQueries({ predicate: (query) => 
          query.queryKey[0] === 'eventTicketTypes' || query.queryKey[0] === 'ticketTypes'
        });
        
        reset();
        // Reset ticket types to default
        setTicketTypes([
          {
            id: Date.now(),
            name: 'General',
            description: 'Standard entry ticket with basic access',
            price: 500,
            total_tickets: 200,
            benefits: ['Standard Entry', 'Basic Access'],
            color: '#6B7280',
            sort_order: 1
          }
        ]);
      },
      onError: (error) => {
        console.error('❌ Create event error:', error);
        console.error('❌ Error response:', error.response?.data);
        
        // User-friendly error messages
        let errorMessage = 'Failed to create event';
        
        if (error.message && !error.message.includes('Network Error')) {
          errorMessage = error.message;
        } else if (error.response?.data?.errors && Array.isArray(error.response.data.errors)) {
          // Validation errors from backend
          const errors = error.response.data.errors;
          const fieldErrors = errors.map(err => {
            const field = err.path || err.param || 'Field';
            const fieldName = field.charAt(0).toUpperCase() + field.slice(1);
            return `${fieldName}: ${err.msg}`;
          }).join('\n');
          errorMessage = `Please fix the following errors:\n${fieldErrors}`;
          
          // Show each error separately
          errors.forEach(err => {
            const field = err.path || err.param || 'Field';
            const fieldName = field.charAt(0).toUpperCase() + field.slice(1);
            toast.error(`${fieldName}: ${err.msg}`, { duration: 4000 });
          });
          return; // Don't show generic error
        } else if (error.response?.data?.message) {
          errorMessage = error.response.data.message;
        } else if (error.response?.status === 400) {
          errorMessage = 'Invalid data - Please check all required fields:\n• Title (3-300 characters)\n• Description (10-2000 characters)\n• Category\n• Event Date\n• At least 1 ticket type with price > 0';
        } else if (error.response?.status === 401) {
          errorMessage = 'Unauthorized - Please login again';
        } else if (error.response?.status === 403) {
          errorMessage = 'Permission denied - Admin access required';
        } else if (error.response?.status === 500) {
          errorMessage = 'Server error - Please try again later';
        } else if (error.message.includes('Network Error')) {
          errorMessage = 'Network error - Check your internet connection';
        }
        
        toast.error(errorMessage, { duration: 6000, style: { whiteSpace: 'pre-line' } });
      },
    }
  );

  // Update event mutation
  const updateEventMutation = useMutation(
    ({ id, data }) => eventsAPI.updateEvent(id, data),
    {
      onSuccess: () => {
        toast.success('Event updated successfully!');
        setEditingEvent(null);
        queryClient.invalidateQueries(['adminEvents']);
        queryClient.invalidateQueries(['events']); // Also invalidate public events
        queryClient.invalidateQueries(['organizerEvents']);
        reset();
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to update event');
      },
    }
  );

  // Delete event mutation
  const deleteEventMutation = useMutation(
    (eventId) => eventsAPI.deleteEvent(eventId),
    {
      onSuccess: () => {
        toast.success('Event deleted successfully!');
        queryClient.invalidateQueries(['adminEvents']);
        queryClient.invalidateQueries(['events']); // Also invalidate public events
        queryClient.invalidateQueries(['organizerEvents']);
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to delete event');
      },
    }
  );

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = useForm();

  const events = eventsData?.data?.events || [];
  const pagination = eventsData?.data?.pagination || {};
  const categories = categoriesData?.data || [];
  const venues = venuesData?.data?.data || [];

  // Debug logging
  console.log('🔍 Admin Events Debug:', {
    eventsData: eventsData?.data,
    eventsCount: events.length,
    pagination,
    currentPage,
    isLoading: eventsLoading,
    error: eventsError
  });

  // Ticket type management functions
  const addTicketType = (templateName) => {
    const template = TICKET_TYPE_TEMPLATES[templateName];
    const newTicketType = {
      id: Date.now(),
      name: template.name,
      description: template.description,
      price: template.defaultPrice,
      total_tickets: template.defaultQuantity,
      benefits: template.benefits,
      color: template.color,
      sort_order: ticketTypes.length + 1
    };
    setTicketTypes([...ticketTypes, newTicketType]);
    setShowTicketTypeDropdown(false);
  };

  const removeTicketType = (id) => {
    if (ticketTypes.length === 1) {
      toast.error('At least one ticket type is required');
      return;
    }
    setTicketTypes(ticketTypes.filter(tt => tt.id !== id));
  };

  const updateTicketType = (id, field, value) => {
    setTicketTypes(ticketTypes.map(tt => 
      tt.id === id ? { ...tt, [field]: value } : tt
    ));
  };

  const onSubmit = (data) => {
    console.log('🔍 Raw form data:', data);
    
    // Validate ticket types
    if (ticketTypes.length === 0) {
      toast.error('Please add at least one ticket type');
      return;
    }
    
    // Validate each ticket type
    for (const tt of ticketTypes) {
      if (!tt.price || tt.price <= 0) {
        toast.error(`${tt.name} ticket: Price must be greater than 0`);
        return;
      }
      if (!tt.total_tickets || tt.total_tickets <= 0) {
        toast.error(`${tt.name} ticket: Quantity must be greater than 0`);
        return;
      }
    }
    
    // Calculate total tickets from all ticket types
    const totalTickets = ticketTypes.reduce((sum, tt) => sum + parseInt(tt.total_tickets || 0), 0);
    
    if (totalTickets === 0) {
      toast.error('Total tickets cannot be 0. Please add ticket quantities.');
      return;
    }
    
    // Use first ticket type price as base price
    const basePrice = ticketTypes[0]?.price || 0;
    
    // Convert tags string to array
    const formattedData = {
      title: data.title?.trim(),
      description: data.description?.trim(),
      categoryId: parseInt(data.categoryId),
      eventDate: data.eventDate,
      endDate: data.endDate || null,
      price: basePrice,
      totalTickets: totalTickets,
      ageRestriction: parseInt(data.ageRestriction) || 0,
      tags: data.tags ? data.tags.split(',').map(tag => tag.trim()).filter(tag => tag) : [],
      imageUrl: data.imageUrl?.trim() || null
    };

    // Only add venueId if it's selected
    if (data.venueId && data.venueId !== '') {
      formattedData.venueId = parseInt(data.venueId);
    } else if (venues.length > 0) {
      formattedData.venueId = venues[0].id;
    }

    console.log('📤 Formatted data being sent:', formattedData);
    console.log('🎫 Ticket types:', ticketTypes);

    if (editingEvent) {
      updateEventMutation.mutate({ id: editingEvent.id, data: formattedData });
    } else {
      createEventMutation.mutate(formattedData);
    }
  };

  const handleEdit = (event) => {
    setEditingEvent(event);
    setValue('title', event.title);
    setValue('description', event.description);
    setValue('categoryId', event.category?.id || '');
    setValue('venueId', event.venue?.id || '');
    setValue('eventDate', format(new Date(event.eventDate), "yyyy-MM-dd'T'HH:mm"));
    setValue('endDate', event.endDate ? format(new Date(event.endDate), "yyyy-MM-dd'T'HH:mm") : '');
    setValue('price', event.price);
    setValue('totalTickets', event.totalTickets);
    setValue('imageUrl', event.imageUrl || '');
    setValue('tags', event.tags?.join(', ') || '');
    setValue('ageRestriction', event.ageRestriction || 0);
    setShowCreateModal(true);
  };

  const handleDelete = (eventId) => {
    if (window.confirm('Are you sure you want to delete this event?')) {
      deleteEventMutation.mutate(eventId);
    }
  };

  const resetForm = () => {
    reset();
    setEditingEvent(null);
    setShowCreateModal(false);
    // Reset ticket types to default
    setTicketTypes([
      {
        id: Date.now(),
        name: 'General',
        description: 'Standard entry ticket with basic access',
        price: 500,
        total_tickets: 200,
        benefits: ['Standard Entry', 'Basic Access'],
        color: '#6B7280',
        sort_order: 1
      }
    ]);
  };

  return (
    <div className="p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Manage Events</h1>
          <div className="flex space-x-3">
            <button
              onClick={() => {
                console.log('🔄 Manual refresh triggered');
                queryClient.clear();
                setTimeout(() => {
                  queryClient.refetchQueries(['adminEvents']);
                  setCurrentPage(1);
                }, 100);
              }}
              className="btn btn-outline"
            >
              🔄 Refresh Events
            </button>
            <button
              onClick={() => setShowCreateModal(true)}
              className="btn btn-primary"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add New Event
            </button>
          </div>
        </div>

        {/* Debug Info */}
        {eventsError && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <h3 className="text-red-800 font-medium">API Error:</h3>
            <p className="text-red-600 text-sm">{eventsError.message}</p>
          </div>
        )}

        {/* Events List */}
        <div className="bg-white rounded-lg shadow-sm">
          {eventsLoading ? (
            <div className="flex justify-center py-12">
              <LoadingSpinner size="lg" />
            </div>
          ) : events.length === 0 ? (
            <div className="text-center py-12">
              <h3 className="text-lg font-medium text-gray-900 mb-2">No events found</h3>
              <p className="text-gray-600 mb-4">Get started by creating your first event</p>
              <button
                onClick={() => setShowCreateModal(true)}
                className="btn btn-primary"
              >
                <Plus className="h-4 w-4 mr-2" />
                Create Event
              </button>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Event
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Category
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Ticket Types
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Tickets
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {events.map((event) => (
                      <tr key={event.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="flex-shrink-0 h-10 w-10">
                              {event.imageUrl ? (
                                <img
                                  className="h-10 w-10 rounded-lg object-cover"
                                  src={event.imageUrl}
                                  alt={event.title}
                                />
                              ) : (
                                <div className="h-10 w-10 rounded-lg bg-gray-200 flex items-center justify-center">
                                  <Calendar className="h-5 w-5 text-gray-400" />
                                </div>
                              )}
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900">
                                {event.title}
                              </div>
                              <div className="text-sm text-gray-500">
                                {event.venue?.name}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span
                            className="inline-flex px-2 py-1 text-xs font-semibold rounded-full"
                            style={{
                              backgroundColor: `${event.category?.color}20`,
                              color: event.category?.color,
                            }}
                          >
                            {event.category?.name}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {format(new Date(event.eventDate), 'MMM dd, yyyy')}
                          <br />
                          <span className="text-gray-500">
                            {format(new Date(event.eventDate), 'h:mm a')}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900">
                          <EventTicketTypesCell eventId={event.id} />
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {event.availableTickets} / {event.totalTickets}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex space-x-2">
                            <button
                              onClick={() => window.open(`/events/${event.id}`, '_blank')}
                              className="text-blue-600 hover:text-blue-900"
                              title="View Event"
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleEdit(event)}
                              className="text-indigo-600 hover:text-indigo-900"
                              title="Edit Event"
                            >
                              <Edit className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(event.id)}
                              className="text-red-600 hover:text-red-900"
                              title="Delete Event"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {pagination.totalPages > 1 && (
                <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200">
                  <div className="flex-1 flex justify-between sm:hidden">
                    <button
                      onClick={() => setCurrentPage(currentPage - 1)}
                      disabled={!pagination.hasPrev}
                      className="btn btn-outline disabled:opacity-50"
                    >
                      Previous
                    </button>
                    <button
                      onClick={() => setCurrentPage(currentPage + 1)}
                      disabled={!pagination.hasNext}
                      className="btn btn-outline disabled:opacity-50"
                    >
                      Next
                    </button>
                  </div>
                  <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                    <div>
                      <p className="text-sm text-gray-700">
                        Showing page <span className="font-medium">{pagination.currentPage}</span> of{' '}
                        <span className="font-medium">{pagination.totalPages}</span>
                      </p>
                    </div>
                    <div>
                      <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                        <button
                          onClick={() => setCurrentPage(currentPage - 1)}
                          disabled={!pagination.hasPrev}
                          className="btn btn-outline disabled:opacity-50"
                        >
                          Previous
                        </button>
                        <button
                          onClick={() => setCurrentPage(currentPage + 1)}
                          disabled={!pagination.hasNext}
                          className="btn btn-outline disabled:opacity-50"
                        >
                          Next
                        </button>
                      </nav>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Create/Edit Event Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
            <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
              <div className="mt-3">
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  {editingEvent ? 'Edit Event' : 'Create New Event'}
                </h3>
                
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700">Title</label>
                      <input
                        {...register('title', { required: 'Title is required' })}
                        type="text"
                        className="input w-full"
                        placeholder="Event title"
                      />
                      {errors.title && (
                        <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
                      )}
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700">Description</label>
                      <textarea
                        {...register('description', { required: 'Description is required' })}
                        rows={3}
                        className="input w-full"
                        placeholder="Event description"
                      />
                      {errors.description && (
                        <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">Category</label>
                      <select
                        {...register('categoryId', { required: 'Category is required' })}
                        className="input w-full"
                      >
                        <option value="">Select category</option>
                        {categories.map((category) => (
                          <option key={category.id} value={category.id}>
                            {category.name}
                          </option>
                        ))}
                      </select>
                      {errors.categoryId && (
                        <p className="mt-1 text-sm text-red-600">{errors.categoryId.message}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">Venue</label>
                      <select
                        {...register('venueId')}
                        className="input w-full"
                      >
                        <option value="">Select venue</option>
                        {venues.map((venue) => (
                          <option key={venue.id} value={venue.id}>
                            {venue.name} - {venue.city}
                          </option>
                        ))}
                      </select>
                      {errors.venueId && (
                        <p className="mt-1 text-sm text-red-600">{errors.venueId.message}</p>
                      )}
                    </div>

                    {/* Ticket Types Section */}
                    <div className="md:col-span-2">
                      <div className="border border-gray-300 rounded-lg p-4 bg-gray-50">
                        <div className="flex justify-between items-center mb-3">
                          <h4 className="text-md font-semibold text-gray-900 flex items-center gap-2">
                            🎫 Ticket Types
                          </h4>
                          <span className="text-sm text-gray-600">
                            Total: {ticketTypes.reduce((sum, tt) => sum + parseInt(tt.total_tickets || 0), 0)} tickets
                          </span>
                        </div>

                        {/* Display ticket types */}
                        <div className="space-y-3 mb-3">
                          {ticketTypes.map((ticketType) => (
                            <TicketTypeCard
                              key={ticketType.id}
                              ticketType={ticketType}
                              onUpdate={updateTicketType}
                              onRemove={removeTicketType}
                              canRemove={ticketTypes.length > 1}
                            />
                          ))}
                        </div>

                        {/* Add Ticket Type Dropdown */}
                        <div className="relative">
                          <button
                            type="button"
                            onClick={() => setShowTicketTypeDropdown(!showTicketTypeDropdown)}
                            className="btn btn-outline w-full flex items-center justify-center gap-2"
                          >
                            <Plus className="h-4 w-4" />
                            Add Ticket Type
                          </button>

                          {showTicketTypeDropdown && (
                            <div className="absolute z-10 mt-2 w-full bg-white border border-gray-200 rounded-lg shadow-lg max-h-64 overflow-y-auto">
                              {Object.keys(TICKET_TYPE_TEMPLATES).map((templateName) => {
                                const template = TICKET_TYPE_TEMPLATES[templateName];
                                return (
                                  <button
                                    key={templateName}
                                    type="button"
                                    onClick={() => addTicketType(templateName)}
                                    className="w-full text-left px-4 py-3 hover:bg-gray-50 border-b border-gray-100 last:border-b-0 transition-colors"
                                  >
                                    <div className="flex items-center gap-3">
                                      <div
                                        className="w-4 h-4 rounded-full flex-shrink-0"
                                        style={{ backgroundColor: template.color }}
                                      />
                                      <div className="flex-1">
                                        <div className="font-medium text-gray-900">{templateName}</div>
                                        <div className="text-xs text-gray-500">{template.description}</div>
                                        <div className="text-xs text-gray-600 mt-1">
                                          Default: ₹{template.defaultPrice} × {template.defaultQuantity} tickets
                                        </div>
                                      </div>
                                    </div>
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">Event Date</label>
                      <input
                        {...register('eventDate', { required: 'Event date is required' })}
                        type="datetime-local"
                        className="input w-full"
                      />
                      {errors.eventDate && (
                        <p className="mt-1 text-sm text-red-600">{errors.eventDate.message}</p>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">End Date (Optional)</label>
                      <input
                        {...register('endDate')}
                        type="datetime-local"
                        className="input w-full"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">Age Restriction</label>
                      <input
                        {...register('ageRestriction')}
                        type="number"
                        min="0"
                        max="21"
                        className="input w-full"
                        placeholder="0 (no restriction)"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700">Image URL (Optional)</label>
                      <input
                        {...register('imageUrl')}
                        type="url"
                        className="input w-full"
                        placeholder="https://example.com/image.jpg"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700">Tags (comma-separated)</label>
                      <input
                        {...register('tags')}
                        type="text"
                        className="input w-full"
                        placeholder="music, live, concert"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end space-x-3 pt-4">
                    <button
                      type="button"
                      onClick={resetForm}
                      className="btn btn-outline"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={createEventMutation.isLoading || updateEventMutation.isLoading}
                      className="btn btn-primary"
                    >
                      {createEventMutation.isLoading || updateEventMutation.isLoading ? (
                        <LoadingSpinner size="sm" />
                      ) : editingEvent ? (
                        'Update Event'
                      ) : (
                        'Create Event'
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Events;