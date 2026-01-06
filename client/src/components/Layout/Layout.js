import React from 'react';
import { Outlet } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import Chatbot from '../Chatbot/Chatbot';

const Layout = () => {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-[#0f1419] flex flex-col transition-colors duration-300">
      <Header />
      <main className="flex-1 bg-gray-50 dark:bg-[#0f1419] transition-colors duration-300">
        <Outlet />
      </main>
      <Footer />
      <Chatbot />
    </div>
  );
};

export default Layout;