import { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import { FaUtensils, FaClipboardList, FaEdit, FaPlus, FaStore, FaStar } from 'react-icons/fa';

const RestaurantDashboard = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (user && user.role !== 'restaurant' && user.role !== 'admin') {
      console.log(user)
      navigate('/');
      return;
    }

    const fetchRestaurants = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('token');

        const response = await axios.get('http://localhost:5000/api/restaurants', {
          headers: { Authorization: `Bearer ${token}` }
        });
        const filteredRestaurants = user.role === 'restaurant'
          ? response.data.data.filter(restaurant => restaurant.owner === user._id)
          : response.data.data;

        setRestaurants(filteredRestaurants);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching restaurants:', err);
        setError('Failed to load restaurants. Please try again.');
        setLoading(false);
      }
    };

    if (user) {
      fetchRestaurants();
    }
  }, [user, navigate]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-4">
          <p className="text-red-700">{error}</p>
        </div>
        <button
          onClick={() => window.location.reload()}
          className="bg-orange-500 text-white px-4 py-2 rounded hover:bg-orange-600"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold">Restaurant Dashboard</h1>
        <Link
          to="/restaurant/create"
          className="bg-orange-500 text-white px-4 py-2 rounded-lg flex items-center hover:bg-orange-600"
        >
          <FaPlus className="mr-2" /> Add New Restaurant
        </Link>
      </div>

      {restaurants.length === 0 ? (
        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <FaStore className="text-gray-300 text-6xl mx-auto mb-4" />
          <h2 className="text-2xl font-semibold mb-2">No Restaurants Yet</h2>
          <p className="text-gray-500 mb-6">You haven't added any restaurants yet. Create your first restaurant to get started.</p>
          <Link
            to="/restaurant/create"
            className="bg-orange-500 text-white px-6 py-3 rounded-lg inline-flex items-center hover:bg-orange-600"
          >
            <FaPlus className="mr-2" /> Create Restaurant
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {restaurants.map(restaurant => (
            <div key={restaurant._id} className="bg-white rounded-lg shadow-md overflow-hidden">
              <div className="h-40 overflow-hidden">
                <img
                  src={restaurant.image || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80'}
                  alt={restaurant.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-4">
                <div className="flex justify-between items-center mb-2">
                  <h2 className="text-xl font-semibold">{restaurant.name}</h2>
                  <div className="flex items-center text-yellow-500">
                    <FaStar className="mr-1" />
                    <span>{restaurant.rating?.toFixed(1) || '0.0'}</span>
                  </div>
                </div>
                <p className="text-gray-500 text-sm mb-4 line-clamp-2">{restaurant.description}</p>

                <div className="grid grid-cols-2 gap-3">
                  <Link
                    to={`/restaurant/menu/${restaurant._id}`}
                    className="bg-blue-500 text-white px-3 py-2 rounded text-center flex items-center justify-center hover:bg-blue-600"
                  >
                    <FaUtensils className="mr-2" /> Manage Menu
                  </Link>
                  <Link
                    to={`/restaurant/orders/${restaurant._id}`}
                    className="bg-green-500 text-white px-3 py-2 rounded text-center flex items-center justify-center hover:bg-green-600"
                  >
                    <FaClipboardList className="mr-2" /> View Orders
                  </Link>
                  <Link
                    to={`/restaurant/edit/${restaurant._id}`}
                    className="bg-yellow-500 text-white px-3 py-2 rounded text-center flex items-center justify-center hover:bg-yellow-600 col-span-2"
                  >
                    <FaEdit className="mr-2" /> Edit Restaurant
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default RestaurantDashboard;