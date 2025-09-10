'use client';
import Link from 'next/link';
import { useAuth } from '@/context/AuthProvider';

const Navbar = () => {
  const { isAuthenticated, user, logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  return (
    <nav className="w-full border-b border-gray-200 bg-white shadow-sm backdrop-blur-md">
      <div className="max-w-[1992px] mx-auto flex items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <div className="flex items-center">
          <Link href={isAuthenticated ? "/" : "/"} className="text-2xl sm:text-3xl font-bold text-black tracking-tight">
            MVP
            <span className="text-gray-600">-</span>
            <span className="bg-gradient-to-r from-gray-700 to-gray-900 bg-clip-text text-transparent">
              BLOGs
            </span>
          </Link>
        </div>

        {/* Auth buttons */}
        <div className="flex items-center space-x-3">
          {isAuthenticated ? (
            <div className="flex items-center space-x-4">
              <Link
                href="/dashboard"
                className="inline-flex items-center px-4 py-2 text-sm font-medium text-gray-700 hover:text-black border border-gray-300 rounded-lg hover:border-gray-400 transition-all duration-200"
              >
                {`Dashbaord`}
              </Link>
              
              <button
                onClick={handleLogout}
                className="inline-flex items-center px-4 py-2 text-sm sm:text-base font-medium text-white bg-gradient-to-r from-red-600 to-red-800 hover:from-red-700 hover:to-red-900 rounded-lg shadow-sm hover:shadow-md transition-all duration-200"
              >
                Logout
              </button>
            </div>
          ) : (
            /* Show login/signup when not authenticated */
            <>
              <Link
                href="/signup"
                className="hidden sm:inline-flex items-center px-4 py-2 text-sm font-medium text-gray-700 hover:text-black border border-gray-300 rounded-lg hover:border-gray-400 transition-all duration-200"
              >
                Sign Up
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center px-4 py-2.5 text-sm sm:text-base font-medium text-white bg-gradient-to-r from-gray-700 to-gray-900 hover:from-gray-800 hover:to-black rounded-lg shadow-sm hover:shadow-md transition-all duration-200"
              >
                Login
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;