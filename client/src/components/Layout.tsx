import React from 'react';
import Sidebar from './Sidebar';
import Navbar from './Navbar';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="min-h-screen bg-workspace text-textMain flex">
      {/* Sidebar - fixed width */}
      <Sidebar />

      {/* Main Workspace Area */}
      <div className="flex-1 flex flex-col pl-64">
        {/* Navbar */}
        <Navbar />

        {/* Dynamic page content */}
        <main className="flex-grow p-8 max-w-6xl w-full mx-auto transition-all duration-300">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
