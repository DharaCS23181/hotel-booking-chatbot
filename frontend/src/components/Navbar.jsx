import { Link, useLocation } from 'react-router-dom';
import { Moon, Sun, HelpCircle } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

export default function Navbar() {
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();

  const links = [
    { name: 'Dashboard', path: '/' },
    { name: 'AI Chat', path: '/chat' },
    { name: 'Hotels', path: '/hotels' },
    { name: 'Explore', path: '/explore' }
  ];

  return (
    <nav className="bg-bg-primary border-b border-border-main sticky top-0 z-50 transition-colors duration-200">
      <div className="max-w-[1500px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-[68px] items-center">
          
          {/* Logo */}
          <div className="flex-shrink-0 flex items-center">
            <Link to="/" className="flex items-center gap-2 group hover:opacity-90 transition-opacity">
              <img 
                src={theme === 'light' ? "/logo-light.png" : "/logo.png"} 
                alt="StayGenie Logo" 
                className={`h-10 sm:h-12 w-auto object-contain transition-all scale-[1.35] origin-left ${
                  theme === 'dark' ? 'drop-shadow-lg' : 'mix-blend-multiply'
                }`} 
              />
            </Link>
          </div>

          {/* Navigation Links - Horizontal even on mobile */}
          <div className="flex-1 flex justify-center px-2 overflow-x-auto whitespace-nowrap no-scrollbar">
            <div className="flex space-x-2 sm:space-x-4">
              {links.map((link) => {
                const isActive = location.pathname === link.path;
                return (
                  <Link
                    key={link.name}
                    to={link.path}
                    className={`relative px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                      isActive
                        ? 'text-brand-red'
                        : 'text-text-secondary hover:text-text-primary'
                    }`}
                  >
                    {link.name}
                    {isActive && (
                      <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-red rounded-t-full"></span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Right Side Icons */}
          <div className="flex items-center space-x-2 sm:space-x-4 ml-4">
            <button className="text-text-secondary hover:text-text-primary p-2 transition-colors">
              <HelpCircle className="h-5 w-5" />
            </button>
            <button 
              onClick={toggleTheme}
              className="text-text-secondary hover:text-text-primary p-2 transition-colors"
              aria-label="Toggle Theme"
            >
              {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
          </div>
          
        </div>
      </div>
    </nav>
  );
}
