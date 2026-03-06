import React, { useState, useEffect, useContext } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { FaStar, FaMapMarkerAlt, FaPhone, FaEnvelope, FaClock, FaPlus } from 'react-icons/fa';
import CartContext from '../context/CartContext';

const RestaurantDetail = () => {
  const { id } = useParams();
  const [restaurant, setRestaurant] = useState(null);
  const [menu, setMenu] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('all');
  const [categories, setCategories] = useState(['all']);
  const { addToCart } = useContext(CartContext);

  useEffect(() => {
    const fetchRestaurantDetails = async () => {
      try {
        setLoading(true);
        const res = await axios.get(`http://localhost:5000/api/restaurants/${id}`);
        setRestaurant(res.data.data.restaurant);
        setMenu(res.data.data.menu);

        const menuCategories = res.data.data.menu.map(item => item.category);
        const uniqueCategories = [...new Set(menuCategories)];
        setCategories(['all', ...uniqueCategories]);

        setLoading(false);
      } catch (err) {
        console.error('Error fetching restaurant details:', err);
        setLoading(false);
      }
    };

    fetchRestaurantDetails();
  }, [id]);

  const handleAddToCart = (item) => {
    addToCart(item, restaurant);
  };

  const filteredMenu = activeCategory === 'all'
    ? menu
    : menu.filter(item => item.category === activeCategory);

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-12">
        <div className="flex justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-orange-500"></div>
        </div>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <h2 className="text-2xl font-bold">Restaurant not found</h2>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="relative h-64 md:h-80 rounded-lg overflow-hidden mb-6">
        <img
          src={restaurant.image || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80'}
          alt={restaurant.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent flex items-end">
          <div className="p-6 text-white w-full">
            <h1 className="text-3xl md:text-4xl font-bold mb-2">{restaurant.name}</h1>
            <div className="flex flex-wrap gap-3 mb-2">
              {restaurant.cuisine?.map((item, index) => (
                <span
                  key={index}
                  className="text-sm bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full"
                >
                  {item}
                </span>
              ))}
            </div>
            <div className="flex items-center">
              <FaStar className="text-yellow-400 mr-1" />
              <span className="mr-4">{restaurant.rating?.toFixed(1)} ({restaurant.reviewCount} reviews)</span>
              <FaMapMarkerAlt className="mr-1" />
              <span>{restaurant.address?.city}, {restaurant.address?.state}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h2 className="text-xl font-bold mb-4">Restaurant Info</h2>
            <p className="text-gray-700 mb-4">{restaurant.description}</p>

            <div className="space-y-3 text-gray-700">
              <div className="flex items-start">
                <FaMapMarkerAlt className="mt-1 mr-2 text-orange-500" />
                <div>
                  <p>{restaurant.address?.street}</p>
                  <p>{restaurant.address?.city}, {restaurant.address?.state} {restaurant.address?.zipCode}</p>
                  <p>{restaurant.address?.country}</p>
                </div>
              </div>

              <div className="flex items-center">
                <FaPhone className="mr-2 text-orange-500" />
                <p>{restaurant.phone}</p>
              </div>

              <div className="flex items-center">
                <FaEnvelope className="mr-2 text-orange-500" />
                <p>{restaurant.email}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-bold mb-4 flex items-center">
              <FaClock className="mr-2 text-orange-500" />
              Opening Hours
            </h2>
            <ul className="space-y-2">
              <li className="flex justify-between">
                <span className="font-semibold">Monday:</span>
                <span>{restaurant.openingHours?.monday?.open} - {restaurant.openingHours?.monday?.close}</span>
              </li>
              <li className="flex justify-between">
                <span className="font-semibold">Tuesday:</span>
                <span>{restaurant.openingHours?.tuesday?.open} - {restaurant.openingHours?.tuesday?.close}</span>
              </li>
              <li className="flex justify-between">
                <span className="font-semibold">Wednesday:</span>
                <span>{restaurant.openingHours?.wednesday?.open} - {restaurant.openingHours?.wednesday?.close}</span>
              </li>
              <li className="flex justify-between">
                <span className="font-semibold">Thursday:</span>
                <span>{restaurant.openingHours?.thursday?.open} - {restaurant.openingHours?.thursday?.close}</span>
              </li>
              <li className="flex justify-between">
                <span className="font-semibold">Friday:</span>
                <span>{restaurant.openingHours?.friday?.open} - {restaurant.openingHours?.friday?.close}</span>
              </li>
              <li className="flex justify-between">
                <span className="font-semibold">Saturday:</span>
                <span>{restaurant.openingHours?.saturday?.open} - {restaurant.openingHours?.saturday?.close}</span>
              </li>
              <li className="flex justify-between">
                <span className="font-semibold">Sunday:</span>
                <span>{restaurant.openingHours?.sunday?.open} - {restaurant.openingHours?.sunday?.close}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-bold mb-6">Menu</h2>

            <div className="mb-6 overflow-x-auto">
              <div className="flex space-x-2 pb-2">
                {categories.map(category => (
                  <button
                    key={category}
                    className={`whitespace-nowrap px-4 py-2 rounded-full ${activeCategory === category
                        ? 'bg-orange-500 text-white'
                        : 'bg-gray-200 hover:bg-gray-300'
                      }`}
                    onClick={() => setActiveCategory(category)}
                  >
                    {category.charAt(0).toUpperCase() + category.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {filteredMenu.length > 0 ? (
              <div className="space-y-4">
                {filteredMenu.map((item) => (
                  <div
                    key={item._id}
                    className="flex flex-col md:flex-row border rounded-lg overflow-hidden hover:shadow-md transition"
                  >
                    <div className="w-full md:w-1/4">
                      <img
                        src={item.image || 'https://images.unsplash.com/photo-1546241072-48010ad2862c?ixlib=rb-1.2.1&auto=format&fit=crop&w=500&q=80'}
                        alt={item.name}
                        className="w-full h-32 md:h-full object-cover"
                      />
                    </div>
                    <div className="w-full md:w-3/4 p-4 flex flex-col">
                      <div className="flex justify-between mb-1">
                        <h3 className="font-bold">{item.name}</h3>
                        <div className="flex items-center">
                          <FaStar className="text-yellow-500 mr-1" />
                          <span className="text-sm">{item.rating?.toFixed(1)}</span>
                        </div>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{item.description}</p>
                      <div className="flex gap-2 mb-2">
                        {item.isVegetarian && (
                          <span className="text-xs px-2 py-1 bg-green-100 text-green-800 rounded">Vegetarian</span>
                        )}
                        {item.isVegan && (
                          <span className="text-xs px-2 py-1 bg-green-100 text-green-800 rounded">Vegan</span>
                        )}
                        {item.isGlutenFree && (
                          <span className="text-xs px-2 py-1 bg-blue-100 text-blue-800 rounded">Gluten Free</span>
                        )}
                      </div>
                      <div className="mt-auto flex justify-between items-center">
                        <span className="font-bold">₹{item.price}</span>
                        <button
                          onClick={() => handleAddToCart(item)}
                          className="flex items-center bg-orange-500 text-white px-3 py-1 rounded hover:bg-orange-600"
                        >
                          <FaPlus className="mr-1" />
                          Add
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-500">No menu items available</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RestaurantDetail;