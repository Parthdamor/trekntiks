import React from 'react';
import { Link, useLocation, Outlet } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Calendar, 
  Ticket, 
  BarChart3,
  ChevronRight 
} from 'lucide-react';

const OrganizerLayout = () => {
  const location = useLocation();

  const navigation = [
    {
      name: 'Dashboard',
      href: '/organizer',
      icon: LayoutDashboard,
      current: location.pathname === '/organizer'
    },
    {
      name: 'My Events',
      href: '/organizer/events',
      icon: Calendar,
      current: location.pathname === '/organizer/events'
    },
    {
      name: 'Bookings',
      href: '/organizer/bookings',
      icon: Ticket,
      current: location.pathname === '/organizer/bookings'
    },
    {
      name: 'Analytics',
      href: '/organizer/analytics',
      icon: BarChart3,
      current: location.pathname === '/organizer/analytics'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="flex">
        {/* Sidebar */}
        <div className="w-64 bg-white shadow-sm border-r border-gray-200">
          <div className="p-6">
            <h2 className="text-lg font-semibold text-gray-900">Organizer Panel</h2>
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

export default OrganizerLayout;