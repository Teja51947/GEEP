
import React from 'react';
import Header from './Header';

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col font-sans">
      <Header />
      <main className="flex-grow container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
      <footer className="bg-gray-dark text-white text-center p-4">
        <p>&copy; {new Date().getFullYear()} GreenVerse. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default Layout;
