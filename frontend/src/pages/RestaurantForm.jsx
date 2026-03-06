import { useState, useEffect, useContext } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import { FaArrowLeft, FaSave, FaClock } from 'react-icons/fa';

const RestaurantForm = () => {
  const { restaurantId } = useParams();
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const isEditMode = !!restaurantId;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    cuisine: [],
    address: {
      street: '',
      city: '',
      state: '',
      zipCode: '',
      country: 'India',
      coordinates: {
        lat: '',
        lng: ''
      }
    },
    phone: '',
    email: '',
    image: '',
    openingHours: {
      monday: { open: '', close: '' },
      tuesday: { open: '', close: '' },
      wednesday: { open: '', close: '' },
      thursday: { open: '', close: '' },
      friday: { open: '', close: '' },
      saturday: { open: '', close: '' },
      sunday: { open: '', close: '' }
    },
    isActive: true
  });

  useEffect(() => {
    // Check if user is a restaurant owner or admin
    if (user && user.role !== 'restaurant' && user.role !== 'admin') {
      navigate('/');
      return;
    }

    const fetchRestaurant = async () => {
      if (!isEditMode) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const token = localStorage.getItem('token');

        // Fetch restaurant details
        const response = await axios.get(`http://localhost:5000/api/restaurants/${restaurantId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        const restaurant = response.data.data.restaurant;

        // Ensure user has permission to edit this restaurant
        if (user.role === 'restaurant' && restaurant.owner !== user._id) {
          setError('You do not have permission to edit this restaurant');
          setLoading(false);
          return;
        }

        // Fill form with restaurant data
        setFormData({
          name: restaurant.name || '',
          description: restaurant.description || '',
          cuisine: restaurant.cuisine || [],
          address: {
            street: restaurant.address?.street || '',
            city: restaurant.address?.city || '',
            state: restaurant.address?.state || '',
            zipCode: restaurant.address?.zipCode || '',
            country: restaurant.address?.country || 'India',
            coordinates: {
              lat: restaurant.address?.coordinates?.lat || '',
              lng: restaurant.address?.coordinates?.lng || ''
            }
          },
          phone: restaurant.phone || '',
          email: restaurant.email || '',
          image: restaurant.image || '',
          openingHours: {
            monday: {
              open: restaurant.openingHours?.monday?.open || '',
              close: restaurant.openingHours?.monday?.close || ''
            },
            tuesday: {
              open: restaurant.openingHours?.tuesday?.open || '',
              close: restaurant.openingHours?.tuesday?.close || ''
            },
            wednesday: {
              open: restaurant.openingHours?.wednesday?.open || '',
              close: restaurant.openingHours?.wednesday?.close || ''
            },
            thursday: {
              open: restaurant.openingHours?.thursday?.open || '',
              close: restaurant.openingHours?.thursday?.close || ''
            },
            friday: {
              open: restaurant.openingHours?.friday?.open || '',
              close: restaurant.openingHours?.friday?.close || ''
            },
            saturday: {
              open: restaurant.openingHours?.saturday?.open || '',
              close: restaurant.openingHours?.saturday?.close || ''
            },
            sunday: {
              open: restaurant.openingHours?.sunday?.open || '',
              close: restaurant.openingHours?.sunday?.close || ''
            }
          },
          isActive: restaurant.isActive !== false
        });

        setLoading(false);
      } catch (err) {
        console.error('Error fetching restaurant:', err);
        setError('Failed to load restaurant data. Please try again.');
        setLoading(false);
      }
    };

    if (user) {
      fetchRestaurant();
    }
  }, [user, restaurantId, isEditMode, navigate]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;

    if (type === 'checkbox') {
      setFormData({
        ...formData,
        [name]: checked
      });
    } else {
      setFormData({
        ...formData,
        [name]: value
      });
    }
  };

  const handleAddressChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      address: {
        ...formData.address,
        [name]: value
      }
    });
  };

  const handleCoordinatesChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      address: {
        ...formData.address,
        coordinates: {
          ...formData.address.coordinates,
          [name]: value
        }
      }
    });
  };

  const handleOpeningHoursChange = (day, field, value) => {
    setFormData({
      ...formData,
      openingHours: {
        ...formData.openingHours,
        [day]: {
          ...formData.openingHours[day],
          [field]: value
        }
      }
    });
  };

  const handleCuisineChange = (e) => {
    const cuisines = e.target.value.split(',').map(cuisine => cuisine.trim());
    setFormData({
      ...formData,
      cuisine: cuisines
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      const token = localStorage.getItem('token');

      if (isEditMode) {
        // Update existing restaurant
        await axios.put(
          `http://localhost:5000/api/restaurants/${restaurantId}`,
          formData,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        alert('Restaurant updated successfully!');
      } else {
        // Create new restaurant
        const response = await axios.post(
          'http://localhost:5000/api/restaurants',
          formData,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        alert('Restaurant created successfully!');
      }

      // Navigate back to dashboard
      navigate('/restaurant/dashboard');
    } catch (err) {
      console.error('Error saving restaurant:', err);
      setError(`Failed to save restaurant: ${err.response?.data?.message || 'Unknown error'}`);
      setSaving(false);
    }
  };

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
        <Link
          to="/restaurant/dashboard"
          className="bg-orange-500 text-white px-4 py-2 rounded hover:bg-orange-600"
        >
          Back to Dashboard
        </Link>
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

      <div className="mb-6">
        <h1 className="text-2xl font-bold">{isEditMode ? 'Edit Restaurant' : 'Create New Restaurant'}</h1>
        <p className="text-gray-600">
          {isEditMode
            ? 'Update your restaurant information'
            : 'Fill in the details to create a new restaurant'}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-md p-6">
        {/* Basic Information */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold mb-4 border-b pb-2">Basic Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-700 mb-1">Restaurant Name *</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                required
                className="w-full p-2 border rounded-md focus:ring-2 focus:ring-orange-500"
              />
            </div>

            <div>
              <label className="block text-gray-700 mb-1">Cuisines (comma separated) *</label>
              <input
                type="text"
                name="cuisine"
                value={formData.cuisine.join(', ')}
                onChange={handleCuisineChange}
                required
                className="w-full p-2 border rounded-md focus:ring-2 focus:ring-orange-500"
                placeholder="e.g. Italian, Pizza, Pasta"
              />
            </div>

            <div>
              <label className="block text-gray-700 mb-1">Phone Number *</label>
              <input
                type="text"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                required
                className="w-full p-2 border rounded-md focus:ring-2 focus:ring-orange-500"
                placeholder="+91 1234567890"
              />
            </div>

            <div>
              <label className="block text-gray-700 mb-1">Email Address *</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                required
                className="w-full p-2 border rounded-md focus:ring-2 focus:ring-orange-500"
                placeholder="restaurant@example.com"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-gray-700 mb-1">Image URL</label>
              <input
                type="text"
                name="image"
                value={formData.image}
                onChange={handleInputChange}
                className="w-full p-2 border rounded-md focus:ring-2 focus:ring-orange-500"
                placeholder="https://example.com/image.jpg"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-gray-700 mb-1">Description *</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                required
                className="w-full p-2 border rounded-md focus:ring-2 focus:ring-orange-500"
                rows="3"
                placeholder="Describe your restaurant..."
              ></textarea>
            </div>

            <div>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  name="isActive"
                  checked={formData.isActive}
                  onChange={handleInputChange}
                  className="rounded text-orange-500 focus:ring-orange-500 mr-2"
                />
                <span>Restaurant is Active</span>
              </label>
            </div>
          </div>
        </div>

        {/* Address Information */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold mb-4 border-b pb-2">Address Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-gray-700 mb-1">Street Address *</label>
              <input
                type="text"
                name="street"
                value={formData.address.street}
                onChange={handleAddressChange}
                required
                className="w-full p-2 border rounded-md focus:ring-2 focus:ring-orange-500"
              />
            </div>

            <div>
              <label className="block text-gray-700 mb-1">City *</label>
              <input
                type="text"
                name="city"
                value={formData.address.city}
                onChange={handleAddressChange}
                required
                className="w-full p-2 border rounded-md focus:ring-2 focus:ring-orange-500"
              />
            </div>

            <div>
              <label className="block text-gray-700 mb-1">State *</label>
              <input
                type="text"
                name="state"
                value={formData.address.state}
                onChange={handleAddressChange}
                required
                className="w-full p-2 border rounded-md focus:ring-2 focus:ring-orange-500"
              />
            </div>

            <div>
              <label className="block text-gray-700 mb-1">ZIP Code *</label>
              <input
                type="text"
                name="zipCode"
                value={formData.address.zipCode}
                onChange={handleAddressChange}
                required
                className="w-full p-2 border rounded-md focus:ring-2 focus:ring-orange-500"
              />
            </div>

            <div>
              <label className="block text-gray-700 mb-1">Country *</label>
              <input
                type="text"
                name="country"
                value={formData.address.country}
                onChange={handleAddressChange}
                required
                className="w-full p-2 border rounded-md focus:ring-2 focus:ring-orange-500"
              />
            </div>

            <div>
              <label className="block text-gray-700 mb-1">Latitude</label>
              <input
                type="text"
                name="lat"
                value={formData.address.coordinates.lat}
                onChange={handleCoordinatesChange}
                className="w-full p-2 border rounded-md focus:ring-2 focus:ring-orange-500"
                placeholder="e.g. 12.9716"
              />
            </div>

            <div>
              <label className="block text-gray-700 mb-1">Longitude</label>
              <input
                type="text"
                name="lng"
                value={formData.address.coordinates.lng}
                onChange={handleCoordinatesChange}
                className="w-full p-2 border rounded-md focus:ring-2 focus:ring-orange-500"
                placeholder="e.g. 77.5946"
              />
            </div>
          </div>
        </div>

        {/* Opening Hours */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold mb-4 border-b pb-2">
            <FaClock className="inline-block mr-2" />
            Opening Hours
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'].map((day) => (
              <div key={day} className="flex flex-col">
                <label className="block text-gray-700 mb-1 capitalize">{day}</label>
                <div className="flex space-x-2">
                  <input
                    type="time"
                    value={formData.openingHours[day].open}
                    onChange={(e) => handleOpeningHoursChange(day, 'open', e.target.value)}
                    className="w-full p-2 border rounded-md focus:ring-2 focus:ring-orange-500"
                    placeholder="Opening Time"
                  />
                  <span className="flex items-center">to</span>
                  <input
                    type="time"
                    value={formData.openingHours[day].close}
                    onChange={(e) => handleOpeningHoursChange(day, 'close', e.target.value)}
                    className="w-full p-2 border rounded-md focus:ring-2 focus:ring-orange-500"
                    placeholder="Closing Time"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end">
          <Link
            to="/restaurant/dashboard"
            className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 mr-2 hover:bg-gray-100"
          >
            Cancel
          </Link>
          <button
            type="submit"
            className="px-6 py-2 bg-orange-500 text-white rounded-md hover:bg-orange-600 flex items-center"
            disabled={saving}
          >
            <FaSave className="mr-2" />
            {saving ? 'Saving...' : (isEditMode ? 'Update Restaurant' : 'Create Restaurant')}
          </button>
        </div>
      </form>
    </div>
  );
};

export default RestaurantForm;