import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import { CurrencyProvider } from './contexts/CurrencyContext';
import { ThemeProvider } from './contexts/ThemeContext';
import Layout from './components/Layout/Layout';
import AdminLayout from './components/Admin/AdminLayout';
import OrganizerLayout from './components/Organizer/OrganizerLayout';
import LoadingSpinner from './components/UI/LoadingSpinner';

// Pages
import Home from './pages/Home';
import Events from './pages/Events';
import EventDetails from './pages/EventDetails';
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';
import Profile from './pages/Profile';
import MyBookings from './pages/MyBookings';
import BookingDetails from './pages/BookingDetails';
import Wishlist from './pages/Wishlist';
import TicketValidation from './pages/TicketValidation';

// Admin Pages
import AdminDashboard from './pages/Admin/Dashboard';
import AdminUsers from './pages/Admin/Users';
import AdminEvents from './pages/Admin/Events';
import AdminBookings from './pages/Admin/Bookings';
import AdminCategories from './pages/Admin/Categories';
import AdminVenues from './pages/Admin/Venues';
import AdminCoupons from './pages/Admin/Coupons';
import AdminLogs from './pages/Admin/Logs';

// Organizer Pages
import OrganizerDashboard from './pages/Organizer/Dashboard';
import OrganizerEvents from './pages/Organizer/Events';
import OrganizerBookings from './pages/Organizer/Bookings';
import OrganizerAnalytics from './pages/Organizer/Analytics';

// Protected Route Component
const ProtectedRoute = ({ children, requiredRole = null }) => {
  const { isAuthenticated, user, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && user?.role !== requiredRole) {
    // Allow admin to access organizer routes
    if (requiredRole === 'organizer' && user?.role === 'admin') {
      return children;
    }
    return <Navigate to="/" replace />;
  }

  return children;
};

// Public Route Component (redirect if authenticated)
const PublicRoute = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return children;
};

function App() {
  const { isLoading } = useAuth();

  if (isLoading) {
    return <LoadingSpinner />;
  }

  return (
    <ThemeProvider>
      <CurrencyProvider>
        <div className="App min-h-screen bg-gray-50 dark:bg-[#0f1419] transition-colors duration-300">
          <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="events" element={<Events />} />
          <Route path="events/:id" element={<EventDetails />} />
          
          {/* Auth Routes */}
          <Route path="login" element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          } />
          <Route path="register" element={
            <PublicRoute>
              <Register />
            </PublicRoute>
          } />

          {/* Protected User Routes */}
          <Route path="profile" element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          } />
          <Route path="my-bookings" element={
            <ProtectedRoute>
              <MyBookings />
            </ProtectedRoute>
          } />
          <Route path="wishlist" element={
            <ProtectedRoute>
              <Wishlist />
            </ProtectedRoute>
          } />
          <Route path="validate-ticket" element={<TicketValidation />} />
          <Route path="validate-ticket/:bookingReference" element={<TicketValidation />} />
          <Route path="bookings/:id" element={
            <ProtectedRoute>
              <BookingDetails />
            </ProtectedRoute>
          } />

          {/* Admin Routes */}
          <Route path="admin" element={
            <ProtectedRoute requiredRole="admin">
              <AdminLayout />
            </ProtectedRoute>
          }>
            <Route index element={<AdminDashboard />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="events" element={<AdminEvents />} />
            <Route path="bookings" element={<AdminBookings />} />
            <Route path="categories" element={<AdminCategories />} />
            <Route path="venues" element={<AdminVenues />} />
            <Route path="coupons" element={<AdminCoupons />} />
            <Route path="logs" element={<AdminLogs />} />
          </Route>

          {/* Organizer Routes */}
          <Route path="organizer" element={
            <ProtectedRoute requiredRole="organizer">
              <OrganizerLayout />
            </ProtectedRoute>
          }>
            <Route index element={<OrganizerDashboard />} />
            <Route path="events" element={<OrganizerEvents />} />
            <Route path="bookings" element={<OrganizerBookings />} />
            <Route path="analytics" element={<OrganizerAnalytics />} />
          </Route>
        </Route>

        {/* 404 Route */}
        <Route path="*" element={
          <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="text-center">
              <h1 className="text-6xl font-bold text-gray-900">404</h1>
              <p className="text-xl text-gray-600 mt-4">Page not found</p>
              <a href="/" className="btn btn-primary mt-6">
                Go Home
              </a>
            </div>
          </div>
        } />
      </Routes>
        </div>
      </CurrencyProvider>
    </ThemeProvider>
  );
}

export default App;