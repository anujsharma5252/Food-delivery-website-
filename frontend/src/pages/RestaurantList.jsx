import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { FaStar, FaMapMarkerAlt, FaSearch, FaFilter } from 'react-icons/fa';

const RestaurantList = () => {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [cuisineFilter, setCuisineFilter] = useState('');
  const [showFilter, setShowFilter] = useState(false);
  const [cuisineOptions, setCuisineOptions] = useState([]);

  useEffect(() => {
    const fetchRestaurants = async () => {
      try {
        setLoading(true);
        const res = await axios.get('http://localhost:5000/api/restaurants');
        setRestaurants(res.data.data);

        // Extract unique cuisine types
        const allCuisines = res.data.data.flatMap(restaurant => restaurant.cuisine || []);
        const uniqueCuisines = [...new Set(allCuisines)];
        setCuisineOptions(uniqueCuisines);

        setLoading(false);
      } catch (err) {
        console.error('Error fetching restaurants:', err);
        setLoading(false);
      }
    };

    fetchRestaurants();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    // In a real app, you might want to fetch from API with search params
    // For now, we'll just filter the existing restaurants
  };

  const toggleFilter = () => {
    setShowFilter(!showFilter);
  };

  // Filter restaurants based on search query and cuisine filter
  const filteredRestaurants = restaurants.filter(restaurant => {
    const matchesSearch = restaurant.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      restaurant.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (restaurant.cuisine && restaurant.cuisine.some(c =>
        c.toLowerCase().includes(searchQuery.toLowerCase())
      ));

    const matchesCuisine = !cuisineFilter ||
      (restaurant.cuisine && restaurant.cuisine.includes(cuisineFilter));

    return matchesSearch && matchesCuisine;
  });

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8 text-center">All Restaurants</h1>

      {/* Search and filter bar */}
      <div className="mb-8">
        <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <FaSearch className="text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search restaurants, cuisines..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="relative">
            <button
              type="button"
              onClick={toggleFilter}
              className="flex items-center px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300"
            >
              <FaFilter className="mr-2" />
              Filter
            </button>

            {showFilter && (
              <div className="absolute top-full left-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-10">
                <div className="p-3">
                  <h3 className="font-semibold mb-2">Cuisine</h3>
                  <div className="space-y-2">
                    <div className="flex items-center">
                      <input
                        id="all-cuisines"
                        type="radio"
                        name="cuisine"
                        checked={cuisineFilter === ''}
                        onChange={() => setCuisineFilter('')}
                        className="mr-2"
                      />
                      <label htmlFor="all-cuisines">All Cuisines</label>
                    </div>
                    {cuisineOptions.map((cuisine) => (
                      <div key={cuisine} className="flex items-center">
                        <input
                          id={`cuisine-${cuisine}`}
                          type="radio"
                          name="cuisine"
                          checked={cuisineFilter === cuisine}
                          onChange={() => setCuisineFilter(cuisine)}
                          className="mr-2"
                        />
                        <label htmlFor={`cuisine-${cuisine}`}>{cuisine}</label>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </form>
      </div>

      {/* Restaurants list */}
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-orange-500"></div>
        </div>
      ) : filteredRestaurants.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRestaurants.map((restaurant) => (
            <Link
              to={`/restaurants/${restaurant._id}`}
              key={restaurant._id}
              className="bg-white rounded-lg overflow-hidden shadow-md hover:shadow-xl transition"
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
                <p className="text-gray-600 mb-1 line-clamp-1">{restaurant.cuisine?.join(', ')}</p>
                <p className="text-gray-500 flex items-center mb-2">
                  <FaMapMarkerAlt className="mr-1" />
                  <span>{restaurant.address?.city || 'City'}</span>
                </p>
                <p className="text-gray-700 text-sm line-clamp-2">{restaurant.description}</p>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <p className="text-xl text-gray-600">No restaurants found</p>
          <p className="text-gray-500 mt-2">Try changing your search or filters</p>
        </div>
      )}
    </div>
  );
};

export default RestaurantList;