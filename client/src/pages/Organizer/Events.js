import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { useForm } from 'react-hook-form';
import { Plus, Edit, Trash2, Eye, Calendar, MapPin } from 'lucide-react';
import { eventsAPI, categoriesAPI, venuesAPI } from '../../services/api';
import LoadingSpinner from '../../components/UI/LoadingSpinner';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const OrganizerEvents = () => {
  const queryClient = useQueryClient();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  // Fetch organizer's events with auto-refresh
  const { data: eventsData, isLoading: eventsLoading, error: eventsError, refetch } = useQuery(
    ['organizerEvents', currentPage],
    async () => {
      console.log('🔍 Fetching organizer events - page:', currentPage);
      const result = await eventsAPI.getEvents({ page: currentPage, limit: 10, organizer: true });
      console.log('📊 Organizer events result:', result.data);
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
    (eventData) => eventsAPI.createEvent(eventData),
    {
      onSuccess: (response) => {
        console.log('✅ Event created successfully:', response);
        toast.success('Event created successfully!');
        setShowCreateModal(false);
        
        // Reset to first page first
        setCurrentPage(1);
        
        // Complete cache reset - more aggressive approach
        queryClient.clear(); // Clear all caches
        
        // Wait a bit then refetch
        setTimeout(() => {
          queryClient.refetchQueries(['organizerEvents']);
          queryClient.refetchQueries(['events']);
          queryClient.refetchQueries(['adminEvents']);
          
          // Force a window reload as last resort
          if (window.confirm('Event created! Refresh page to see it immediately?')) {
            window.location.reload();
          }
        }, 500);
        
        reset();
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || 'Failed to create event');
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
        queryClient.invalidateQueries(['organizerEvents']);
        queryClient.invalidateQueries(['events']); // Also invalidate public events
        queryClient.invalidateQueries(['adminEvents']);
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
        queryClient.invalidateQueries(['organizerEvents']);
        queryClient.invalidateQueries(['events']); // Also invalidate public events
        queryClient.invalidateQueries(['adminEvents']);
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
  console.log('🔍 Organizer Events Debug:', {
    eventsData: eventsData?.data,
    eventsCount: events.length,
    pagination,
    currentPage,
    isLoading: eventsLoading,
    error: eventsError
  });

  const onSubmit = (data) => {
    // Convert tags string to array
    const formattedData = {
      title: data.title?.trim(),
      description: data.description?.trim(),
      categoryId: parseInt(data.categoryId),
      eventDate: data.eventDate,
      endDate: data.endDate || null,
      price: parseFloat(data.price),
      totalTickets: parseInt(data.totalTickets),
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
  };

  return (
    <div className="p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900">My Events</h1>
          <div className="flex space-x-3">
            <button
              onClick={() => {
                console.log('🔄 Manual refresh triggered');
                queryClient.clear();
                setTimeout(() => {
                  queryClient.refetchQueries(['organizerEvents']);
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
              Create New Event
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
              <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No events yet</h3>
              <p className="text-gray-600 mb-4">Create your first event to get started</p>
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
                        Price
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Tickets
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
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
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          ${event.price}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {event.availableTickets} / {event.totalTickets}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            new Date(event.eventDate) > new Date() 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-gray-100 text-gray-800'
                          }`}>
                            {new Date(event.eventDate) > new Date() ? 'Upcoming' : 'Past'}
                          </span>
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

        {/* Create/Edit Event Modal - Same as Admin Events */}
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

                    <div>
                      <label className="block text-sm font-medium text-gray-700">Price (₹)</label>
                      <input
                        {...register('price', { required: 'Price is required', min: 0 })}
                        type="number"
                        step="0.01"
                        className="input w-full"
                        placeholder="299.00"
                      />
                      {errors.price && (
                        <p className="mt-1 text-sm text-red-600">{errors.price.message}</p>
                      )}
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
                      <label className="block text-sm font-medium text-gray-700">Total Tickets</label>
                      <input
                        {...register('totalTickets', { required: 'Total tickets is required', min: 1 })}
                        type="number"
                        className="input w-full"
                        placeholder="100"
                      />
                      {errors.totalTickets && (
                        <p className="mt-1 text-sm text-red-600">{errors.totalTickets.message}</p>
                      )}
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

export default OrganizerEvents;