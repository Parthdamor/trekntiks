import React from 'react';
import { Link, useLocation, Outlet } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Calendar, 
  Users, 
  Ticket, 
  Tag, 
  FileText,
  ChevronRight,
  Percent,
  MapPin
} from 'lucide-react';

const AdminLayout = () => {
  const location = useLocation();

  const navigation = [
    {
      name: 'Dashboard',
      href: '/admin',
      icon: LayoutDashboard,
      current: location.pathname === '/admin'
    },
    {
      name: 'Events',
      href: '/admin/events',
      icon: Calendar,
      current: location.pathname === '/admin/events'
    },
    {
      name: 'Users',
      href: '/admin/users',
      icon: Users,
      current: location.pathname === '/admin/users'
    },
    {
      name: 'Bookings',
      href: '/admin/bookings',
      icon: Ticket,
      current: location.pathname === '/admin/bookings'
    },
    {
      name: 'Categories',
      href: '/admin/categories',
      icon: Tag,
      current: location.pathname === '/admin/categories'
    },
    {
      name: 'Venues',
      href: '/admin/venues',
      icon: MapPin,
      current: location.pathname === '/admin/venues'
    },
    {
      name: 'Coupons',
      href: '/admin/coupons',
      icon: Percent,
      current: location.pathname === '/admin/coupons'
    },
    {
      name: 'Logs',
      href: '/admin/logs',
      icon: FileText,
      current: location.pathname === '/admin/logs'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="flex">
        {/* Sidebar */}
        <div className="w-64 bg-white shadow-sm border-r border-gray-200">
          <div className="p-6">
            <h2 className="text-lg font-semibold text-gray-900">Admin Panel</h2>
          </div>
          <nav className="px-3 pb-6">
            <ul className="space-y-1">
              {navigation.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.name}>
                    <Link
                      to={item.href}
                      className={`group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                        item.current
                          ? 'bg-primary-50 text-primary-700 border-r-2 border-primary-700'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <Icon
                        className={`mr-3 h-5 w-5 ${
                          item.current ? 'text-primary-500' : 'text-gray-400 group-hover:text-gray-500'
                        }`}
                      />
                      {item.name}
                      {item.current && (
                        <ChevronRight className="ml-auto h-4 w-4 text-primary-500" />
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>

        {/* Main content */}
        <div className="flex-1">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default AdminLayout;