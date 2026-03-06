import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { FaSearch, FaMapMarkerAlt, FaStar } from 'react-icons/fa';

const Home = () => {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [location, setLocation] = useState('');

  useEffect(() => {
    const fetchRestaurants = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/restaurants');
        console.log('Fetched restaurants:', res.data.data);
        setRestaurants(res.data.data.slice(0, 6));
        setLoading(false);
      } catch (err) {
        console.error('Error fetching restaurants:', err);
        setLoading(false);
      }
    };

    fetchRestaurants();
  }, []);


  return (
    <div>
      <section className="relative bg-gray-900 text-white">
        <div className="absolute inset-0 overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80"
            alt="Food background"
            className="w-full h-full object-cover opacity-40"
          />
        </div>
        <div className="relative container flex flex-col items-center mx-auto px-4 py-24 text-center">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6">
            Delicious Food, <br className="hidden md:block" />
            Delivered Fast
          </h1>
          <p className="text-xl md:text-2xl mb-8 max-w-2xl mx-auto">
            Order your favorite meals from the best restaurants in your area
          </p>
        </div>
      </section>

      <section className="py-12 bg-gray-100">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold mb-8 text-center">Top Restaurants</h2>

          {loading ? (
            <div className="flex justify-center">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-orange-500"></div>
            </div>
          ) : restaurants.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {restaurants.map((restaurant) => (
                <Link
                  to={`/restaurants/${restaurant._id}`}
                  key={restaurant._id}
                  className="bg-white rounded-lg overflow-hidden shadow-md hover:shadow-lg transition"
                >
                  <img
                    src={restaurant.image || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80'}
                    alt={restaurant.name}
                    className="w-full h-48 object-cover"
                  />
                  <div className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-xl font-semibold">{restaurant.name}</h3>
                      <div className="flex items-center bg-green-100 text-green-800 px-2 py-1 rounded">
                        <FaStar className="text-yellow-500 mr-1" />
                        <span>{restaurant.rating?.toFixed(1)}</span>
                      </div>
                    </div>
                    <p className="text-gray-600 mb-2">{restaurant.cuisine?.join(', ')}</p>
                    <p className="text-gray-500">
                      <FaMapMarkerAlt className="inline mr-1" />
                      {restaurant.address?.city || 'City'}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-600 text-lg">No restaurants found. Please try again later.</p>
            </div>
          )}

          <div className="text-center mt-10">
            <Link to="/restaurants" className="bg-orange-500 text-white py-2 px-6 rounded-full hover:bg-orange-600 transition">
              View All Restaurants
            </Link>
          </div>
        </div>
      </section>

      <section className="py-12">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold mb-12 text-center">How It Works</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-orange-100 w-20 h-20 mx-auto rounded-full flex items-center justify-center mb-6">
                <span className="text-3xl text-orange-500">1</span>
              </div>
              <h3 className="text-xl font-semibold mb-3">Choose a Restaurant</h3>
              <p className="text-gray-600">Browse through our selection of top-rated restaurants in your area.</p>
            </div>

            <div className="text-center">
              <div className="bg-orange-100 w-20 h-20 mx-auto rounded-full flex items-center justify-center mb-6">
                <span className="text-3xl text-orange-500">2</span>
              </div>
              <h3 className="text-xl font-semibold mb-3">Select Your Meal</h3>
              <p className="text-gray-600">Explore menus and choose your favorite dishes with customization options.</p>
            </div>

            <div className="text-center">
              <div className="bg-orange-100 w-20 h-20 mx-auto rounded-full flex items-center justify-center mb-6">
                <span className="text-3xl text-orange-500">3</span>
              </div>
              <h3 className="text-xl font-semibold mb-3">Enjoy Your Delivery</h3>
              <p className="text-gray-600">Track your order in real-time and enjoy hot, fresh food delivered to your door.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;