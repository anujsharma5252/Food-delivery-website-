import { useContext, useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaShoppingCart, FaUser, FaSignOutAlt, FaStore, FaUserCog } from 'react-icons/fa';
import AuthContext from '../../context/AuthContext';
import CartContext from '../../context/CartContext';

const Header = () => {
  const { isAuthenticated, user, logout } = useContext(AuthContext);
  const { getCartCount } = useContext(CartContext);
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const toggleMenu = () => {
    setMenuOpen(!menuOpen);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <header className="bg-orange-500 text-white">
      <nav className="container mx-auto px-4 py-4 flex items-center justify-between">
        <Link to="/" className="flex items-center space-x-2">
          <span className="text-xl font-bold">QuickBite</span>
        </Link>

        <div className="hidden md:flex items-center space-x-6">
          <Link to="/" className="hover:text-orange-200">Home</Link>
          <Link to="/restaurants" className="hover:text-orange-200">Restaurants</Link>

          {/* Add restaurant dashboard link for restaurant owners */}
          {isAuthenticated && user?.role === 'restaurant' && (
            <Link to="/restaurant/dashboard" className="hover:text-orange-200">Restaurant Dashboard</Link>
          )}

          {/* Add admin dashboard link for admins */}
          {isAuthenticated && user?.role === 'admin' && (
            <Link to="/admin/dashboard" className="hover:text-orange-200">Admin Dashboard</Link>
          )}
        </div>

        <div className="flex items-center space-x-4">
          {/* Only show cart for regular users */}
          {(!isAuthenticated || (isAuthenticated && user?.role === 'user')) && (
            <Link to="/cart" className="relative hover:text-orange-200">
              <FaShoppingCart className="text-xl" />
              {getCartCount() > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {getCartCount()}
                </span>
              )}
            </Link>
          )}

          {isAuthenticated ? (
            <div className="relative group" ref={menuRef}>
              <button
                className="flex items-center space-x-1 hover:text-orange-200"
                onClick={toggleMenu}
              >
                <FaUser className="text-lg" />
                <span>{user?.name?.split(' ')[0]}</span>
              </button>
              {menuOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg overflow-hidden z-10">
                  <div className="py-2">
                    <Link to="/profile" className="block px-4 py-2 text-gray-800 hover:bg-orange-100">My Profile</Link>

                    {/* Show different links based on user role */}
                    {user?.role === 'user' && (
                      <Link to="/orders" className="block px-4 py-2 text-gray-800 hover:bg-orange-100">My Orders</Link>
                    )}

                    {user?.role === 'restaurant' && (
                      <Link to="/restaurant/dashboard" className="block px-4 py-2 text-gray-800 hover:bg-orange-100">
                        <div className="flex items-center">
                          <FaStore className="mr-2" />
                          <span>Restaurant Dashboard</span>
                        </div>
                      </Link>
                    )}

                    {user?.role === 'admin' && (
                      <Link to="/admin/dashboard" className="block px-4 py-2 text-gray-800 hover:bg-orange-100">
                        <div className="flex items-center">
                          <FaUserCog className="mr-2" />
                          <span>Admin Dashboard</span>
                        </div>
                      </Link>
                    )}

                    <button
                      onClick={handleLogout}
                      className="block w-full text-left px-4 py-2 text-gray-800 hover:bg-orange-100"
                    >
                      <div className="flex items-center">
                        <FaSignOutAlt className="mr-2" />
                        <span>Logout</span>
                      </div>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="bg-white text-orange-500 py-1 px-4 rounded-full hover:bg-orange-100">
              Login / Register
            </Link>
          )}
        </div>

        <button className="md:hidden">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16m-7 6h7" />
          </svg>
        </button>
      </nav>
    </header>
  );
};

export default Header;