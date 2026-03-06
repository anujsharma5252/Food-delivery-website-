import { Link } from 'react-router-dom';
import { FaExclamationTriangle, FaHome } from 'react-icons/fa';

const NotFound = () => {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
      <FaExclamationTriangle className="text-orange-500 text-6xl mb-4" />
      <h1 className="text-4xl font-bold mb-4">404 - Page Not Found</h1>
      <p className="text-lg text-gray-600 mb-8">
        Oops! The page you are looking for might have been removed or doesn't exist.
      </p>
      <Link
        to="/"
        className="flex items-center bg-orange-500 hover:bg-orange-600 text-white font-medium py-2 px-6 rounded-full transition"
      >
        <FaHome className="mr-2" />
        Return to Home Page
      </Link>
    </div>
  );
};

export default NotFound;