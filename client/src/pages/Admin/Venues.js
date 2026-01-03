import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { 
  Plus, 
  Edit, 
  Trash2, 
  MapPin, 
  Users, 
  Phone, 
  Mail,
  X,
  Save,
  Building
} from 'lucide-react';
import { venuesAPI } from '../../services/api';
import LoadingSpinner from '../../components/UI/LoadingSpinner';
import toast from 'react-hot-toast';

const Venues = () => {
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [editingVenue, setEditingVenue] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    city: '',
    state: '',
    country: '',
    postalCode: '',
    capacity: '',
    latitude: '',
    longitude: '',
    facilities: [],
    contactEmail: '',
    contactPhone: ''
  });

  // Fetch venues
  const { data: venuesData, isLoading } = useQuery(
    ['venues', { page: currentPage, search: searchQuery }],
    () => venuesAPI.getVenues({ 
      page: currentPage, 
      limit: 10,
      search: searchQuery 
    }),
    {
      keepPreviousData: true,
    }
  );

  // Create venue mutation
  const createVenueMutation = useMutation(
    (data) => venuesAPI.createVenue(data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('venues');
        setShowModal(false);
        resetForm();
        toast.success('Venue created successfully!');
      },
      onError: (error) => {
        console.error('❌ Create venue error:', error);
        console.error('❌ Error response:', error.response?.data);
        
        let errorMessage = 'Failed to create venue';
        
        if (error.response?.data?.errors) {
          // Validation errors
          const validationErrors = error.response.data.errors.map(err => err.msg).join('\n');
          errorMessage = `Validation failed:\n${validationErrors}`;
        } else if (error.response?.data?.message) {
          errorMessage = error.response.data.message;
        }
        
        toast.error(errorMessage);
      },
    }
  );

  // Update venue mutation
  const updateVenueMutation = useMutation(
    ({ id, data }) => venuesAPI.updateVenue(id, data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('venues');
        setShowModal(false);
        setEditingVenue(null);
        resetForm();
        toast.success('Venue updated successfully!');
      },
      onError: (error) => {
        const errorMessage = error.response?.data?.message || 'Failed to update venue';
        toast.error(errorMessage);
      },
    }
  );

  // Delete venue mutation
  const deleteVenueMutation = useMutation(
    (id) => venuesAPI.deleteVenue(id),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('venues');
        toast.success('Venue deleted successfully!');
      },
      onError: (error) => {
        const errorMessage = error.response?.data?.message || 'Failed to delete venue';
        toast.error(errorMessage);
      },
    }
  );

  const venues = venuesData?.data?.data || [];
  const pagination = venuesData?.data?.pagination || {};

  const resetForm = () => {
    setFormData({
      name: '',
      address: '',
      city: '',
      state: '',
      country: '',
      postalCode: '',
      capacity: '',
      latitude: '',
      longitude: '',
      facilities: [],
      contactEmail: '',
      contactPhone: ''
    });
  };

  const handleEdit = (venue) => {
    setEditingVenue(venue);
    setFormData({
      name: venue.name || '',
      address: venue.address || '',
      city: venue.city || '',
      state: venue.state || '',
      country: venue.country || '',
      postalCode: venue.postalCode || '',
      capacity: venue.capacity || '',
      latitude: venue.latitude || '',
      longitude: venue.longitude || '',
      facilities: venue.facilities || [],
      contactEmail: venue.contactEmail || '',
      contactPhone: venue.contactPhone || ''
    });
    setShowModal(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Client-side validation
    const errors = [];
    
    if (!formData.name || formData.name.trim().length < 2) {
      errors.push('Venue name must be at least 2 characters');
    }
    
    if (!formData.address || formData.address.trim().length < 10) {
      errors.push('Address must be at least 10 characters');
    }
    
    if (!formData.city || formData.city.trim().length < 2) {
      errors.push('City must be at least 2 characters');
    }
    
    if (!formData.country || formData.country.trim().length < 2) {
      errors.push('Country must be at least 2 characters');
    }
    
    if (!formData.capacity || parseInt(formData.capacity) < 1) {
      errors.push('Capacity must be at least 1');
    }
    
    if (errors.length > 0) {
      toast.error(`Validation failed:\n${errors.join('\n')}`);
      return;
    }
    
    const submitData = {
      ...formData,
      name: formData.name.trim(),
      address: formData.address.trim(),
      city: formData.city.trim(),
      state: formData.state.trim(),
      country: formData.country.trim(),
      postalCode: formData.postalCode.trim(),
      contactEmail: formData.contactEmail.trim(),
      contactPhone: formData.contactPhone.trim(),
      capacity: parseInt(formData.capacity) || 0,
      latitude: formData.latitude ? parseFloat(formData.latitude) : null,
      longitude: formData.longitude ? parseFloat(formData.longitude) : null,
    };

    console.log('🏢 Submitting venue data:', submitData);

    if (editingVenue) {
      updateVenueMutation.mutate({ id: editingVenue.id, data: submitData });
    } else {
      createVenueMutation.mutate(submitData);
    }
  };

  const handleDelete = (venue) => {
    if (window.confirm(`Are you sure you want to delete "${venue.name}"?`)) {
      deleteVenueMutation.mutate(venue.id);
    }
  };

  const handleFacilityToggle = (facility) => {
    setFormData(prev => ({
      ...prev,
      facilities: prev.facilities.includes(facility)
        ? prev.facilities.filter(f => f !== facility)
        : [...prev.facilities, facility]
    }));
  };

  const commonFacilities = [
    'Parking', 'WiFi', 'Air Conditioning', 'Sound System', 'Projector', 
    'Stage', 'Kitchen', 'Restrooms', 'Wheelchair Accessible', 'Security'
  ];

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Venues Management</h1>
        <p className="text-gray-600">Manage event venues and locations</p>
      </div>

      {/* Actions Bar */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="flex-1">
          <input
            type="text"
            placeholder="Search venues..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input w-full"
          />
        </div>
        <button
          onClick={() => {
            resetForm();
            setEditingVenue(null);
            setShowModal(true);
          }}
          className="btn btn-primary"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add Venue
        </button>
      </div>

      {/* Venues List */}
      {isLoading ? (
        <div className="flex justify-center py-12">
          <LoadingSpinner size="lg" />
        </div>
      ) : venues.length === 0 ? (
        <div className="text-center py-12">
          <Building className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No venues found</h3>
          <p className="text-gray-600 mb-4">Get started by creating your first venue</p>
          <button
            onClick={() => {
              resetForm();
              setEditingVenue(null);
              setShowModal(true);
            }}
            className="btn btn-primary"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add First Venue
          </button>
        </div>
      ) : (
        <>
          <div className="bg-white shadow-sm rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Venue
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Location
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Capacity
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Contact
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {venues.map((venue) => (
                    <tr key={venue.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10">
                            <div className="h-10 w-10 rounded-lg bg-primary-100 flex items-center justify-center">
                              <MapPin className="h-5 w-5 text-primary-600" />
                            </div>
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">
                              {venue.name}
                            </div>
                            <div className="text-sm text-gray-500">
                              {venue.facilities?.length || 0} facilities
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{venue.city}</div>
                        <div className="text-sm text-gray-500">{venue.country}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center text-sm text-gray-900">
                          <Users className="h-4 w-4 mr-1 text-gray-400" />
                          {venue.capacity || 'N/A'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {venue.contactEmail && (
                          <div className="flex items-center mb-1">
                            <Mail className="h-3 w-3 mr-1" />
                            {venue.contactEmail}
                          </div>
                        )}
                        {venue.contactPhone && (
                          <div className="flex items-center">
                            <Phone className="h-3 w-3 mr-1" />
                            {venue.contactPhone}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleEdit(venue)}
                            className="text-primary-600 hover:text-primary-900"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(venue)}
                            className="text-red-600 hover:text-red-900"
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
          </div>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="flex justify-center mt-6">
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setCurrentPage(currentPage - 1)}
                  disabled={!pagination.hasPrev}
                  className="btn btn-outline disabled:opacity-50"
                >
                  Previous
                </button>
                
                <span className="px-4 py-2 text-sm text-gray-600">
                  Page {pagination.currentPage} of {pagination.totalPages}
                </span>
                
                <button
                  onClick={() => setCurrentPage(currentPage + 1)}
                  disabled={!pagination.hasNext}
                  className="btn btn-outline disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">
                  {editingVenue ? 'Edit Venue' : 'Add New Venue'}
                </h2>
                <button
                  onClick={() => {
                    setShowModal(false);
                    setEditingVenue(null);
                    resetForm();
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Basic Information */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Venue Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                      className="input w-full"
                      placeholder="Enter venue name"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Capacity
                    </label>
                    <input
                      type="number"
                      value={formData.capacity}
                      onChange={(e) => setFormData(prev => ({ ...prev, capacity: e.target.value }))}
                      className="input w-full"
                      placeholder="Maximum capacity"
                    />
                  </div>
                </div>

                {/* Address */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Address *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.address}
                    onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                    className="input w-full"
                    placeholder="Street address"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      City *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.city}
                      onChange={(e) => setFormData(prev => ({ ...prev, city: e.target.value }))}
                      className="input w-full"
                      placeholder="City"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      State
                    </label>
                    <input
                      type="text"
                      value={formData.state}
                      onChange={(e) => setFormData(prev => ({ ...prev, state: e.target.value }))}
                      className="input w-full"
                      placeholder="State"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Country *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.country}
                      onChange={(e) => setFormData(prev => ({ ...prev, country: e.target.value }))}
                      className="input w-full"
                      placeholder="Country"
                    />
                  </div>
                </div>

                {/* Contact Information */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Contact Email
                    </label>
                    <input
                      type="email"
                      value={formData.contactEmail}
                      onChange={(e) => setFormData(prev => ({ ...prev, contactEmail: e.target.value }))}
                      className="input w-full"
                      placeholder="contact@venue.com"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Contact Phone
                    </label>
                    <input
                      type="tel"
                      value={formData.contactPhone}
                      onChange={(e) => setFormData(prev => ({ ...prev, contactPhone: e.target.value }))}
                      className="input w-full"
                      placeholder="+1 (555) 123-4567"
                    />
                  </div>
                </div>

                {/* Coordinates */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Latitude
                    </label>
                    <input
                      type="number"
                      step="any"
                      value={formData.latitude}
                      onChange={(e) => setFormData(prev => ({ ...prev, latitude: e.target.value }))}
                      className="input w-full"
                      placeholder="40.7128"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Longitude
                    </label>
                    <input
                      type="number"
                      step="any"
                      value={formData.longitude}
                      onChange={(e) => setFormData(prev => ({ ...prev, longitude: e.target.value }))}
                      className="input w-full"
                      placeholder="-74.0060"
                    />
                  </div>
                </div>

                {/* Facilities */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Facilities
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                    {commonFacilities.map((facility) => (
                      <label key={facility} className="flex items-center">
                        <input
                          type="checkbox"
                          checked={formData.facilities.includes(facility)}
                          onChange={() => handleFacilityToggle(facility)}
                          className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                        />
                        <span className="ml-2 text-sm text-gray-700">{facility}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowModal(false);
                      setEditingVenue(null);
                      resetForm();
                    }}
                    className="btn btn-outline"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={createVenueMutation.isLoading || updateVenueMutation.isLoading}
                    className="btn btn-primary"
                  >
                    <Save className="h-4 w-4 mr-2" />
                    {editingVenue ? 'Update' : 'Create'} Venue
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Venues;