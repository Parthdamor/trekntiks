import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Settings,
  Camera,
  Edit3,
  Save,
  X,
  Heart,
  Ticket,
  Star,
  Award,
  Activity,
  Shield,
  Bell,
  Lock,
  Eye,
  EyeOff,
  Upload,
  Trash2
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { bookingsAPI, socialAPI, usersAPI } from '../services/api';
import LoadingSpinner from '../components/UI/LoadingSpinner';
import Price from '../components/Currency/Price';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');
  const [showPassword, setShowPassword] = useState(false);
  const [profileData, setProfileData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: user?.address || '',
    bio: user?.bio || '',
    dateOfBirth: user?.dateOfBirth || '',
    profilePicture: user?.profilePicture || null
  });

  // Sync profileData with user data when user changes
  useEffect(() => {
    if (user) {
      setProfileData({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        email: user.email || '',
        phone: user.phone || '',
        address: user.address || '',
        bio: user.bio || '',
        dateOfBirth: user.dateOfBirth || '',
        profilePicture: user.profilePicture || null
      });
    }
  }, [user]);

  // Fetch user's bookings
  const { data: bookingsData, isLoading: bookingsLoading } = useQuery(
    'userBookings',
    () => bookingsAPI.getMyBookings(),
    {
      enabled: !!user
    }
  );

  // Fetch user's wishlist
  const { data: wishlistData, isLoading: wishlistLoading } = useQuery(
    'userWishlist',
    () => socialAPI.getWishlist({ limit: 5 }),
    {
      enabled: !!user
    }
  );

  // Update profile mutation
  const updateProfileMutation = useMutation(
    (data) => usersAPI.updateProfile(data),
    {
      onSuccess: (response) => {
        console.log('✅ Profile update response:', response.data);
        updateUser(response.data.user);
        setIsEditing(false);
        queryClient.invalidateQueries('userProfile');
        toast.success('Profile updated successfully!');
      },
      onError: (error) => {
        console.error('❌ Profile update error:', error);
        console.error('❌ Error response:', error.response?.data);
        const errorMessage = error.response?.data?.message || 'Failed to update profile';
        toast.error(errorMessage);
      }
    }
  );

  const handleInputChange = (field, value) => {
    setProfileData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSave = () => {
    console.log('👤 Saving profile data:', profileData);
    updateProfileMutation.mutate(profileData);
  };

  const handleCancel = () => {
    setProfileData({
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      email: user?.email || '',
      phone: user?.phone || '',
      address: user?.address || '',
      bio: user?.bio || '',
      dateOfBirth: user?.dateOfBirth || '',
      profilePicture: user?.profilePicture || null
    });
    setIsEditing(false);
  };

  const handleProfilePictureUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      // In a real app, you'd upload to a service like AWS S3
      const reader = new FileReader();
      reader.onload = (e) => {
        handleInputChange('profilePicture', e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const bookings = bookingsData?.data?.bookings || [];
  const wishlist = wishlistData?.data?.events || [];
  const totalBookings = bookings.length;
  const totalSpent = bookings.reduce((sum, booking) => sum + (booking.totalAmount || 0), 0);
  const upcomingEvents = bookings.filter(booking =>
    new Date(booking.event?.eventDate) > new Date()
  ).length;

  const tabs = [
    { id: 'profile', label: '👤 Profile', icon: User },
    { id: 'activity', label: '📊 Activity', icon: Activity },
    { id: 'settings', label: '⚙️ Settings', icon: Settings }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 dark:!bg-[#0a0e1a] particle-bg py-8">
      {/* Floating background elements */}
      <div className="absolute top-0 left-0 w-64 h-64 bg-gradient-to-br from-primary-400/10 to-secondary-400/10 dark:from-primary-600/20 dark:to-secondary-600/20 rounded-full animate-morphing-blob"></div>
      <div className="absolute bottom-0 right-0 w-48 h-48 bg-gradient-to-br from-secondary-400/10 to-primary-400/10 dark:from-secondary-600/20 dark:to-primary-600/20 rounded-full animate-floating-elements"></div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Header */}
        <div className="text-center mb-8 animate-bounce-in-top">
          <h1 className="text-4xl md:text-5xl font-bold text-gradient-animated mb-4">
            👤 My Profile
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300 animate-fade-in" style={{ animationDelay: '0.3s' }}>
            Manage your account and preferences
          </p>
        </div>

        {/* Profile Header Card */}
        <div className="glass-card dark:!bg-[#1a1f2e] rounded-3xl shadow-2xl p-8 mb-8 animate-scale-in-center hover-glow relative overflow-hidden">
          {/* Animated background */}
          <div className="absolute inset-0 bg-gradient-to-r from-primary-50/30 via-white/30 to-secondary-50/30 dark:from-primary-900/20 dark:via-[#1a1f2e]/30 dark:to-secondary-900/20 animate-gradient-shift opacity-50"></div>

          <div className="relative z-10">
            <div className="flex flex-col md:flex-row items-center md:items-start space-y-6 md:space-y-0 md:space-x-8">
              {/* Profile Picture */}
              <div className="relative group">
                <div className="w-32 h-32 rounded-full overflow-hidden bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center animate-float relative">
                  {profileData.profilePicture ? (
                    <img
                      src={profileData.profilePicture}
                      alt="Profile"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <User className="h-16 w-16 text-white" />
                  )}

                  {/* Upload overlay */}
                  {isEditing && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <label className="cursor-pointer">
                        <Camera className="h-8 w-8 text-white animate-pulse" />
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleProfilePictureUpload}
                          className="hidden"
                        />
                      </label>
                    </div>
                  )}
                </div>

                {/* Status indicator */}
                <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-green-500 rounded-full border-4 border-white flex items-center justify-center animate-pulse">
                  <div className="w-3 h-3 bg-white rounded-full"></div>
                </div>
              </div>

              {/* Profile Info */}
              <div className="flex-1 text-center md:text-left">
                <div className="flex items-center justify-center md:justify-start space-x-3 mb-2">
                  <h2 className="text-3xl font-bold text-gradient-primary animate-text-glow">
                    {user?.firstName} {user?.lastName}
                  </h2>
                  <div className="flex items-center space-x-1">
                    <Shield className="h-5 w-5 text-green-500 animate-pulse" />
                    <span className="text-sm text-green-600 font-medium">Verified</span>
                  </div>
                </div>

                <p className="text-gray-600 dark:text-gray-300 mb-4 animate-fade-in">
                  {profileData.bio || 'Event enthusiast and booking expert'}
                </p>

                <div className="flex flex-wrap justify-center md:justify-start gap-4 text-sm text-gray-600 dark:text-gray-300">
                  <div className="flex items-center space-x-1 animate-fade-in" style={{ animationDelay: '0.1s' }}>
                    <Mail className="h-4 w-4 animate-pulse" />
                    <span>{user?.email}</span>
                  </div>
                  <div className="flex items-center space-x-1 animate-fade-in" style={{ animationDelay: '0.2s' }}>
                    <Calendar className="h-4 w-4 animate-bounce" />
                    <span>Member since {format(new Date(user?.createdAt || new Date()), 'MMM yyyy')}</span>
                  </div>
                  <div className="flex items-center space-x-1 animate-fade-in" style={{ animationDelay: '0.3s' }}>
                    <Award className="h-4 w-4 text-yellow-500 animate-spin" style={{ animationDuration: '3s' }} />
                    <span className="capitalize font-medium text-primary-600">{user?.role}</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex space-x-3">
                {!isEditing ? (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="btn btn-primary animate-button-pulse hover-glow hover:scale-105 transition-all duration-300"
                  >
                    <Edit3 className="h-4 w-4 mr-2 animate-float" />
                    Edit Profile
                  </button>
                ) : (
                  <div className="flex space-x-2">
                    <button
                      onClick={handleSave}
                      disabled={updateProfileMutation.isLoading}
                      className="btn btn-primary animate-button-pulse hover-glow hover:scale-105 transition-all duration-300"
                    >
                      {updateProfileMutation.isLoading ? (
                        <LoadingSpinner size="sm" />
                      ) : (
                        <>
                          <Save className="h-4 w-4 mr-2 animate-pulse" />
                          Save
                        </>
                      )}
                    </button>
                    <button
                      onClick={handleCancel}
                      className="btn btn-outline hover:scale-105 transition-all duration-300"
                    >
                      <X className="h-4 w-4 mr-2" />
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          {[
            { label: 'Total Bookings', value: totalBookings, icon: Ticket, color: 'from-blue-400 to-blue-600', delay: '0s' },
            { label: 'Upcoming Events', value: upcomingEvents, icon: Calendar, color: 'from-green-400 to-green-600', delay: '0.1s' },
            { label: 'Wishlist Items', value: wishlist.length, icon: Heart, color: 'from-red-400 to-red-600', delay: '0.2s' },
            { label: 'Total Spent', value: <Price amount={totalSpent} />, icon: Award, color: 'from-purple-400 to-purple-600', delay: '0.3s' }
          ].map((stat, index) => (
            <div
              key={stat.label}
              className={`glass-card dark:!bg-[#1a1f2e] rounded-2xl p-6 hover-lift animate-scale-in-center animate-stagger-${index + 1}`}
              style={{ animationDelay: stat.delay }}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-300 mb-1">{stat.label}</p>
                  <p className="text-2xl font-bold text-gradient-primary">{stat.value}</p>
                </div>
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center animate-float`}>
                  <stat.icon className="h-6 w-6 text-white" />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="glass-card dark:!bg-[#1a1f2e] rounded-2xl shadow-xl mb-8 animate-slide-in-elliptic-top-fwd">
          <div className="border-b border-gray-200/50 dark:border-gray-700/50">
            <nav className="flex space-x-8 px-6">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-4 px-2 border-b-2 font-medium text-sm transition-all duration-300 hover:scale-105 ${activeTab === tab.id
                      ? 'border-primary-500 text-primary-600 dark:text-primary-400 animate-text-glow'
                      : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                    }`}
                >
                  <tab.icon className="h-4 w-4 inline mr-2 animate-pulse" />
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>

          <div className="p-6">
            {/* Profile Tab */}
            {activeTab === 'profile' && (
              <div className="space-y-6 animate-fade-in">
                <h3 className="text-lg font-semibold text-gradient-primary mb-4 animate-text-glow">
                  Personal Information
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* First Name */}
                  <div className="animate-fade-in" style={{ animationDelay: '0.1s' }}>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      First Name
                    </label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={profileData.firstName}
                        onChange={(e) => handleInputChange('firstName', e.target.value)}
                        className="input w-full hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <p className="text-gray-900 dark:text-gray-100 py-2 px-3 bg-gray-50 dark:!bg-[#2d3548] rounded-lg">
                        {profileData.firstName}
                      </p>
                    )}
                  </div>

                  {/* Last Name */}
                  <div className="animate-fade-in" style={{ animationDelay: '0.2s' }}>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Last Name
                    </label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={profileData.lastName}
                        onChange={(e) => handleInputChange('lastName', e.target.value)}
                        className="input w-full hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <p className="text-gray-900 dark:text-gray-100 py-2 px-3 bg-gray-50 dark:!bg-[#2d3548] rounded-lg">
                        {profileData.lastName}
                      </p>
                    )}
                  </div>

                  {/* Email */}
                  <div className="animate-fade-in" style={{ animationDelay: '0.3s' }}>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Email Address
                    </label>
                    <p className="text-gray-900 dark:text-gray-100 py-2 px-3 bg-gray-50 dark:!bg-[#2d3548] rounded-lg flex items-center">
                      <Mail className="h-4 w-4 mr-2 text-gray-400 dark:text-gray-500 animate-pulse" />
                      {profileData.email}
                    </p>
                  </div>

                  {/* Phone */}
                  <div className="animate-fade-in" style={{ animationDelay: '0.4s' }}>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Phone Number
                    </label>
                    {isEditing ? (
                      <input
                        type="tel"
                        value={profileData.phone}
                        onChange={(e) => handleInputChange('phone', e.target.value)}
                        className="input w-full hover:scale-105 transition-transform duration-300"
                        placeholder="Enter phone number"
                      />
                    ) : (
                      <p className="text-gray-900 dark:text-gray-100 py-2 px-3 bg-gray-50 dark:!bg-[#2d3548] rounded-lg flex items-center">
                        <Phone className="h-4 w-4 mr-2 text-gray-400 dark:text-gray-500 animate-pulse" />
                        {profileData.phone || 'Not provided'}
                      </p>
                    )}
                  </div>

                  {/* Date of Birth */}
                  <div className="animate-fade-in" style={{ animationDelay: '0.5s' }}>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Date of Birth
                    </label>
                    {isEditing ? (
                      <input
                        type="date"
                        value={profileData.dateOfBirth}
                        onChange={(e) => handleInputChange('dateOfBirth', e.target.value)}
                        className="input w-full hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <p className="text-gray-900 dark:text-gray-100 py-2 px-3 bg-gray-50 dark:!bg-[#2d3548] rounded-lg flex items-center">
                        <Calendar className="h-4 w-4 mr-2 text-gray-400 dark:text-gray-500 animate-bounce" />
                        {profileData.dateOfBirth ? format(new Date(profileData.dateOfBirth), 'MMM dd, yyyy') : 'Not provided'}
                      </p>
                    )}
                  </div>

                  {/* Address */}
                  <div className="animate-fade-in" style={{ animationDelay: '0.6s' }}>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Address
                    </label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={profileData.address}
                        onChange={(e) => handleInputChange('address', e.target.value)}
                        className="input w-full hover:scale-105 transition-transform duration-300"
                        placeholder="Enter your address"
                      />
                    ) : (
                      <p className="text-gray-900 dark:text-gray-100 py-2 px-3 bg-gray-50 dark:!bg-[#2d3548] rounded-lg flex items-center">
                        <MapPin className="h-4 w-4 mr-2 text-gray-400 dark:text-gray-500 animate-bounce" />
                        {profileData.address || 'Not provided'}
                      </p>
                    )}
                  </div>
                </div>

                {/* Bio */}
                <div className="animate-fade-in" style={{ animationDelay: '0.7s' }}>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Bio
                  </label>
                  {isEditing ? (
                    <textarea
                      value={profileData.bio}
                      onChange={(e) => handleInputChange('bio', e.target.value)}
                      rows={4}
                      className="input w-full hover:scale-105 transition-transform duration-300"
                      placeholder="Tell us about yourself..."
                    />
                  ) : (
                    <p className="text-gray-900 dark:text-gray-100 py-3 px-3 bg-gray-50 dark:!bg-[#2d3548] rounded-lg min-h-[100px]">
                      {profileData.bio || 'No bio provided'}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Activity Tab */}
            {activeTab === 'activity' && (
              <div className="space-y-6 animate-fade-in">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Recent Bookings */}
                  <div className="animate-slide-up">
                    <h3 className="text-lg font-semibold text-gradient-primary mb-4 animate-text-glow">
                      🎫 Recent Bookings
                    </h3>
                    {bookingsLoading ? (
                      <LoadingSpinner />
                    ) : bookings.length > 0 ? (
                      <div className="space-y-3">
                        {bookings.slice(0, 5).map((booking, index) => (
                          <div
                            key={booking.id}
                            className={`glass-card dark:!bg-[#1a1f2e] p-4 rounded-xl hover-lift animate-scale-in-center animate-stagger-${Math.min(index + 1, 5)}`}
                            style={{ animationDelay: `${index * 0.1}s` }}
                          >
                            <div className="flex items-center justify-between">
                              <div>
                                <h4 className="font-medium text-gray-900 dark:text-gray-100 animate-text-glow">
                                  {booking.event?.title}
                                </h4>
                                <p className="text-sm text-gray-600 dark:text-gray-300 flex items-center">
                                  <Calendar className="h-3 w-3 mr-1 animate-pulse" />
                                  {format(new Date(booking.event?.eventDate), 'MMM dd, yyyy')}
                                </p>
                              </div>
                              <div className="text-right">
                                <p className="font-semibold text-gradient-primary animate-heartbeat">
                                  ${booking.totalAmount}
                                </p>
                                <span className={`inline-flex px-2 py-1 text-xs rounded-full ${booking.bookingStatus === 'confirmed'
                                    ? 'bg-green-100 text-green-800'
                                    : 'bg-yellow-100 text-yellow-800'
                                  }`}>
                                  {booking.bookingStatus}
                                </span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-gray-500 dark:text-gray-400 text-center py-8">No bookings yet</p>
                    )}
                  </div>

                  {/* Wishlist */}
                  <div className="animate-slide-up" style={{ animationDelay: '0.3s' }}>
                    <h3 className="text-lg font-semibold text-gradient-primary mb-4 animate-text-glow">
                      ❤️ Wishlist
                    </h3>
                    {wishlistLoading ? (
                      <LoadingSpinner />
                    ) : wishlist.length > 0 ? (
                      <div className="space-y-3">
                        {wishlist.map((event, index) => (
                          <div
                            key={event.id}
                            className={`glass-card dark:!bg-[#1a1f2e] p-4 rounded-xl hover-lift animate-scale-in-center animate-stagger-${Math.min(index + 1, 5)}`}
                            style={{ animationDelay: `${index * 0.1}s` }}
                          >
                            <div className="flex items-center justify-between">
                              <div>
                                <h4 className="font-medium text-gray-900 dark:text-gray-100 animate-text-glow">
                                  {event.title}
                                </h4>
                                <p className="text-sm text-gray-600 dark:text-gray-300 flex items-center">
                                  <MapPin className="h-3 w-3 mr-1 animate-bounce" />
                                  {event.venue?.city}
                                </p>
                              </div>
                              <div className="text-right">
                                <p className="font-semibold text-gradient-primary animate-heartbeat">
                                  ${event.price}
                                </p>
                                <div className="flex items-center text-yellow-500">
                                  <Star className="h-3 w-3 mr-1 animate-pulse" />
                                  <span className="text-xs">{event.averageRating?.toFixed(1) || 'N/A'}</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-gray-500 dark:text-gray-400 text-center py-8">No wishlist items</p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Settings Tab */}
            {activeTab === 'settings' && (
              <div className="space-y-6 animate-fade-in">
                <h3 className="text-lg font-semibold text-gradient-primary mb-4 animate-text-glow">
                  ⚙️ Account Settings
                </h3>

                <div className="space-y-4">
                  {/* Notification Settings */}
                  <div className="glass-card dark:!bg-[#1a1f2e] p-6 rounded-xl animate-slide-up">
                    <h4 className="font-medium text-gray-900 dark:text-gray-100 mb-4 flex items-center">
                      <Bell className="h-5 w-5 mr-2 animate-pulse" />
                      Notification Preferences
                    </h4>
                    <div className="space-y-3">
                      {[
                        { label: 'Email notifications for new events', id: 'email_events' },
                        { label: 'SMS notifications for bookings', id: 'sms_bookings' },
                        { label: 'Push notifications for reminders', id: 'push_reminders' },
                        { label: 'Marketing emails', id: 'marketing_emails' }
                      ].map((setting, index) => (
                        <label key={setting.id} className={`flex items-center animate-fade-in`} style={{ animationDelay: `${index * 0.1}s` }}>
                          <input
                            type="checkbox"
                            className="rounded border-gray-300 text-primary-600 focus:ring-primary-500 hover:scale-110 transition-transform duration-300"
                            defaultChecked={index < 2}
                          />
                          <span className="ml-3 text-sm text-gray-700 dark:text-gray-300">{setting.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Privacy Settings */}
                  <div className="glass-card dark:!bg-[#1a1f2e] p-6 rounded-xl animate-slide-up" style={{ animationDelay: '0.2s' }}>
                    <h4 className="font-medium text-gray-900 dark:text-gray-100 mb-4 flex items-center">
                      <Lock className="h-5 w-5 mr-2 animate-pulse" />
                      Privacy Settings
                    </h4>
                    <div className="space-y-3">
                      {[
                        { label: 'Make profile public', id: 'public_profile' },
                        { label: 'Show booking history', id: 'show_bookings' },
                        { label: 'Allow event recommendations', id: 'recommendations' }
                      ].map((setting, index) => (
                        <label key={setting.id} className={`flex items-center animate-fade-in`} style={{ animationDelay: `${index * 0.1}s` }}>
                          <input
                            type="checkbox"
                            className="rounded border-gray-300 text-primary-600 focus:ring-primary-500 hover:scale-110 transition-transform duration-300"
                            defaultChecked={index === 2}
                          />
                          <span className="ml-3 text-sm text-gray-700 dark:text-gray-300">{setting.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Danger Zone */}
                  <div className="glass-card dark:!bg-[#1a1f2e] p-6 rounded-xl border-red-200 dark:border-red-900 animate-slide-up" style={{ animationDelay: '0.4s' }}>
                    <h4 className="font-medium text-red-900 dark:text-red-400 mb-4 flex items-center">
                      <Trash2 className="h-5 w-5 mr-2 animate-pulse" />
                      Danger Zone
                    </h4>
                    <div className="space-y-3">
                      <button className="btn bg-red-600 text-white hover:bg-red-700 hover:scale-105 transition-all duration-300">
                        Delete Account
                      </button>
                      <p className="text-sm text-red-600 dark:text-red-400">
                        This action cannot be undone. All your data will be permanently deleted.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;