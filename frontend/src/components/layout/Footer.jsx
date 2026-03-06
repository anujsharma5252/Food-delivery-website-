import { Link } from 'react-router-dom';
import { FaFacebook, FaTwitter, FaInstagram } from 'react-icons/fa';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gray-800 text-white">
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Logo and description */}
          <div className="col-span-1 md:col-span-1">
            <h2 className="text-xl font-bold mb-4">QuickBite</h2>
            <p className="text-gray-300 mb-4">
              Delicious food delivered fast to your doorstep. Order from your favorite local restaurants.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="text-white hover:text-orange-400">
                <FaFacebook size={20} />
              </a>
              <a href="#" className="text-white hover:text-orange-400">
                <FaTwitter size={20} />
              </a>
              <a href="#" className="text-white hover:text-orange-400">
                <FaInstagram size={20} />
              </a>
            </div>
          </div>

          {/* Quick links */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li><Link to="/" className="text-gray-300 hover:text-orange-400">Home</Link></li>
              <li><Link to="/restaurants" className="text-gray-300 hover:text-orange-400">Restaurants</Link></li>
              <li><Link to="/cart" className="text-gray-300 hover:text-orange-400">Cart</Link></li>
            </ul>
          </div>

          {/* Customer service */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Customer Service</h3>
            <ul className="space-y-2">
              <li><Link to="#" className="text-gray-300 hover:text-orange-400">Contact Us</Link></li>
              <li><Link to="#" className="text-gray-300 hover:text-orange-400">FAQ</Link></li>
              <li><Link to="#" className="text-gray-300 hover:text-orange-400">Terms & Conditions</Link></li>
              <li><Link to="#" className="text-gray-300 hover:text-orange-400">Privacy Policy</Link></li>
            </ul>
          </div>

          {/* Contact info */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Contact Us</h3>
            <address className="not-italic text-gray-300">
              <p>1234 Foodie Avenue</p>
              <p>Tasty Town, FL 12345</p>
              <p className="mt-2">Email: info@quickbite.com</p>
              <p>Phone: (123) 456-7890</p>
            </address>
          </div>
        </div>

        <div className="border-t border-gray-700 mt-8 pt-6 text-center text-gray-400">
          <p>&copy; {currentYear} QuickBite. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;