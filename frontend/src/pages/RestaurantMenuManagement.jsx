import { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import {
  FaArrowLeft,
  FaPlus,
  FaEdit,
  FaTrash,
  FaSearch,
  FaSave,
  FaTimes
} from 'react-icons/fa';

const RestaurantMenuManagement = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [restaurant, setRestaurant] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [currentItem, setCurrentItem] = useState(null);
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [categories, setCategories] = useState(['all']);

  const initialFormState = {
    name: '',
    description: '',
    price: '',
    category: '',
    isVegetarian: false,
    isVegan: false,
    isGlutenFree: false,
    isAvailable: true,
    image: '',
    ingredients: '',
    preparationTime: '15'
  };

  const [formData, setFormData] = useState(initialFormState);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    if (user && user.role !== 'restaurant' && user.role !== 'admin') {
      navigate('/');
      return;
    }

    const fetchRestaurantData = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('token');

        const restaurantsResponse = await axios.get('http://localhost:5000/api/restaurants', {
          headers: {
             Authorization: `Bearer ${token}`
        }
        });

        const userRestaurant = restaurantsResponse.data.data.find(
          restaurant => restaurant.owner === user.id
        );

        if (!userRestaurant) {
          navigate('/restaurant/create');
          return;
        }

        setRestaurant(userRestaurant);

        const menuResponse = await axios.get(`http://localhost:5000/api/foods?restaurant=${userRestaurant._id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        setMenuItems(menuResponse.data.data);

        const menuCategories = menuResponse.data.data.map(item => item.category);
        const uniqueCategories = [...new Set(menuCategories)];
        setCategories(['all', ...uniqueCategories]);

        setLoading(false);
      } catch (err) {
        console.error('Error fetching restaurant data:', err);
        setError('Failed to load restaurant data. Please try again.');
        setLoading(false);
      }
    };

    if (user) {
      fetchRestaurantData();
    }
  }, [user, navigate]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const openAddModal = () => {
    setFormData(initialFormState);
    setIsEditing(false);
    setShowModal(true);
  };

  const openEditModal = (item) => {
    setFormData({
      name: item.name,
      description: item.description,
      price: item.price.toString(),
      category: item.category,
      isVegetarian: item.isVegetarian,
      isVegan: item.isVegan || false,
      isGlutenFree: item.isGlutenFree || false,
      isAvailable: item.isAvailable,
      image: item.image || '',
      ingredients: item.ingredients ? item.ingredients.join(', ') : '',
      preparationTime: item.preparationTime ? item.preparationTime.toString() : '15'
    });
    setCurrentItem(item);
    setIsEditing(true);
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem('token');

      const menuItemData = {
        ...formData,
        price: parseFloat(formData.price),
        preparationTime: parseInt(formData.preparationTime),
        ingredients: formData.ingredients ? formData.ingredients.split(',').map(item => item.trim()) : [],
        restaurant: restaurant._id
      };

      if (isEditing) {
        await axios.put(
          `http://localhost:5000/api/foods/${currentItem._id}`,
          menuItemData,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        setMenuItems(menuItems.map(item =>
          item._id === currentItem._id ? { ...item, ...menuItemData } : item
        ));
      } else {
        const response = await axios.post(
          'http://localhost:5000/api/foods',
          menuItemData,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        setMenuItems([...menuItems, response.data.data]);

        if (!categories.includes(menuItemData.category)) {
          setCategories([...categories, menuItemData.category]);
        }
      }

      setShowModal(false);
      setFormData(initialFormState);
      setCurrentItem(null);

    } catch (err) {
      console.error('Error saving menu item:', err);
      alert('Failed to save menu item. Please try again.');
    }
  };

  const handleDeleteItem = async (itemId) => {
    if (!window.confirm('Are you sure you want to delete this menu item?')) {
      return;
    }

    try {
      const token = localStorage.getItem('token');

      await axios.delete(`http://localhost:5000/api/foods/${itemId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setMenuItems(menuItems.filter(item => item._id !== itemId));

    } catch (err) {
      console.error('Error deleting menu item:', err);
      alert('Failed to delete menu item. Please try again.');
    }
  };

  const handleToggleAvailability = async (item) => {
    try {
      const token = localStorage.getItem('token');

      await axios.put(
        `http://localhost:5000/api/foods/${item._id}`,
        { ...item, isAvailable: !item.isAvailable },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setMenuItems(menuItems.map(menuItem =>
        menuItem._id === item._id
          ? { ...menuItem, isAvailable: !menuItem.isAvailable }
          : menuItem
      ));

    } catch (err) {
      console.error('Error updating availability:', err);
      alert('Failed to update item availability. Please try again.');
    }
  };

  const filteredMenuItems = menuItems.filter(item => {
    const matchesCategory = categoryFilter === 'all' || item.category === categoryFilter;
    const matchesSearch = !searchTerm ||
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.description.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <Link
          to="/restaurant/dashboard"
          className="inline-flex items-center text-orange-500 hover:text-orange-600"
        >
          <FaArrowLeft className="mr-2" /> Back to Dashboard
        </Link>
      </div>

      <div className="mb-6 flex flex-col md:flex-row md:justify-between md:items-center">
        <h1 className="text-2xl font-bold mb-4 md:mb-0">Menu Management</h1>

        <button
          onClick={openAddModal}
          className="bg-orange-500 text-white px-4 py-2 rounded-md hover:bg-orange-600 inline-flex items-center"
        >
          <FaPlus className="mr-2" /> Add Menu Item
        </button>
      </div>

      <div className="mb-6 flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-4">
        {/* Search */}
        <div className="relative md:w-64">
          <input
            type="text"
            placeholder="Search menu items..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 p-2 border rounded-md w-full focus:ring-2 focus:ring-orange-500"
          />
          <FaSearch className="absolute left-3 top-3 text-gray-400" />
        </div>

        {/* Category Filter */}
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="p-2 border rounded-md focus:ring-2 focus:ring-orange-500"
        >
          {categories.map(category => (
            <option key={category} value={category}>
              {category === 'all' ? 'All Categories' : category}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-4">
          <p className="text-red-700">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-2 text-red-600 underline"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Menu Items Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredMenuItems.length === 0 ? (
          <div className="md:col-span-2 lg:col-span-3 py-12 text-center text-gray-500">
            {searchTerm || categoryFilter !== 'all'
              ? 'No menu items match your search criteria.'
              : 'No menu items yet. Click "Add Menu Item" to create your first dish!'}
          </div>
        ) : (
          filteredMenuItems.map(item => (
            <div key={item._id} className="bg-white rounded-lg shadow-md overflow-hidden">
              {/* Item Image */}
              <div className="h-48 overflow-hidden">
                <img
                  src={item.image || 'https://via.placeholder.com/500x300?text=No+Image'}
                  alt={item.name}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="p-4">
                <div className="flex justify-between items-start">
                  <h3 className="text-lg font-bold">{item.name}</h3>
                  <span className="font-semibold text-orange-500">₹{item.price.toFixed(2)}</span>
                </div>

                <p className="text-gray-600 text-sm mt-1 line-clamp-2">{item.description}</p>

                <div className="flex flex-wrap gap-1 mt-2">
                  {item.isVegetarian && (
                    <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">Veg</span>
                  )}
                  {item.isVegan && (
                    <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">Vegan</span>
                  )}
                  {item.isGlutenFree && (
                    <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">Gluten Free</span>
                  )}
                  <span className="px-2 py-1 bg-gray-100 text-gray-800 text-xs rounded-full">{item.category}</span>
                </div>

                <div className="mt-4 flex items-center justify-between">
                  <div>
                    <label className="inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={item.isAvailable}
                        onChange={() => handleToggleAvailability(item)}
                        className="sr-only"
                      />
                      <div className={`relative inline-block w-10 h-5 rounded-full transition-colors ${
                        item.isAvailable ? 'bg-green-500' : 'bg-gray-300'
                      }`}>
                        <span className={`inline-block w-4 h-4 transform transition-transform bg-white rounded-full ${
                          item.isAvailable ? 'translate-x-5' : 'translate-x-1'
                        }`} />
                      </div>
                      <span className="ml-2 text-sm text-gray-600">
                        {item.isAvailable ? 'Available' : 'Unavailable'}
                      </span>
                    </label>
                  </div>

                  <div className="flex space-x-2">
                    <button
                      onClick={() => openEditModal(item)}
                      className="p-2 text-blue-500 hover:text-blue-700"
                      title="Edit"
                    >
                      <FaEdit />
                    </button>
                    <button
                      onClick={() => handleDeleteItem(item._id)}
                      className="p-2 text-red-500 hover:text-red-700"
                      title="Delete"
                    >
                      <FaTrash />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add/Edit Menu Item Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-lg max-w-4xl w-full max-h-90vh overflow-y-auto">
            {/* Modal Header */}
            <div className="border-b px-6 py-4 flex justify-between items-center">
              <h3 className="text-lg font-semibold">
                {isEditing ? 'Edit Menu Item' : 'Add New Menu Item'}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                &times;
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSubmit}>
              <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Item Details */}
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Item Name*
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                    className="w-full p-2 border rounded-md focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description*
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    required
                    rows="3"
                    className="w-full p-2 border rounded-md focus:ring-2 focus:ring-orange-500"
                  ></textarea>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Price (₹)*
                  </label>
                  <input
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleInputChange}
                    required
                    min="0"
                    step="0.01"
                    className="w-full p-2 border rounded-md focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Category*
                  </label>
                  <input
                    type="text"
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    required
                    placeholder="e.g. Pizza, Burger, Dessert"
                    className="w-full p-2 border rounded-md focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Preparation Time (minutes)
                  </label>
                  <input
                    type="number"
                    name="preparationTime"
                    value={formData.preparationTime}
                    onChange={handleInputChange}
                    min="1"
                    className="w-full p-2 border rounded-md focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Image URL
                  </label>
                  <input
                    type="text"
                    name="image"
                    value={formData.image}
                    onChange={handleInputChange}
                    placeholder="https://example.com/image.jpg"
                    className="w-full p-2 border rounded-md focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Ingredients (comma-separated)
                  </label>
                  <input
                    type="text"
                    name="ingredients"
                    value={formData.ingredients}
                    onChange={handleInputChange}
                    placeholder="e.g. tomato, cheese, basil"
                    className="w-full p-2 border rounded-md focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                {/* Dietary Options */}
                <div className="md:col-span-2">
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Dietary Options</h4>
                  <div className="flex flex-wrap gap-4">
                    <label className="inline-flex items-center">
                      <input
                        type="checkbox"
                        name="isVegetarian"
                        checked={formData.isVegetarian}
                        onChange={handleInputChange}
                        className="rounded text-orange-500 focus:ring-orange-500 h-4 w-4"
                      />
                      <span className="ml-2">Vegetarian</span>
                    </label>

                    <label className="inline-flex items-center">
                      <input
                        type="checkbox"
                        name="isVegan"
                        checked={formData.isVegan}
                        onChange={handleInputChange}
                        className="rounded text-orange-500 focus:ring-orange-500 h-4 w-4"
                      />
                      <span className="ml-2">Vegan</span>
                    </label>

                    <label className="inline-flex items-center">
                      <input
                        type="checkbox"
                        name="isGlutenFree"
                        checked={formData.isGlutenFree}
                        onChange={handleInputChange}
                        className="rounded text-orange-500 focus:ring-orange-500 h-4 w-4"
                      />
                      <span className="ml-2">Gluten Free</span>
                    </label>

                    <label className="inline-flex items-center">
                      <input
                        type="checkbox"
                        name="isAvailable"
                        checked={formData.isAvailable}
                        onChange={handleInputChange}
                        className="rounded text-orange-500 focus:ring-orange-500 h-4 w-4"
                      />
                      <span className="ml-2">Available</span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="border-t px-6 py-4 flex justify-end space-x-4">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 flex items-center"
                >
                  <FaTimes className="mr-2" /> Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-orange-500 text-white rounded-md hover:bg-orange-600 flex items-center"
                >
                  <FaSave className="mr-2" /> {isEditing ? 'Update Item' : 'Add Item'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default RestaurantMenuManagement;