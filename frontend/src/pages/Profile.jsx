import React, { useState, useContext, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import {
  FaUser,
  FaEnvelope,
  FaPhone,
  FaMapMarkerAlt,
  FaEdit,
  FaPlus,
  FaTrash,
  FaCheck,
  FaReceipt,
  FaSave,
  FaTimes
} from 'react-icons/fa';

const Profile = () => {
  const { user } = useContext(AuthContext);
  const [profileData, setProfileData] = useState({
    name: '',
    email: '',
    phone: ''
  });
  const [isEditing, setIsEditing] = useState(false);
  const [addresses, setAddresses] = useState([]);
  const [isAddingAddress, setIsAddingAddress] = useState(false);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');
  const [newAddress, setNewAddress] = useState({
    street: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'India',
    isDefault: false
  });

  useEffect(() => {
    if (user) {
      setProfileData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || ''
      });
      fetchAddresses();
      fetchRecentOrders();
    }
  }, [user]);

  const fetchAddresses = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAddresses(response.data.user.address || []);
    } catch (err) {
      console.error('Error fetching addresses:', err);
    }
  };

  const fetchRecentOrders = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/api/orders', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setRecentOrders(response.data.data.slice(0, 3));
      setLoading(false);
    } catch (err) {
      console.error('Error fetching orders:', err);
      setError('Failed to load your recent orders.');
      setLoading(false);
    }
  };

  // Handle profile update
  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.put(`http://localhost:5000/api/users/${user._id}`, profileData, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setIsEditing(false);
      setSuccessMessage('Profile updated successfully!');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      setError('Failed to update profile. Please try again.');
      setTimeout(() => setError(''), 3000);
    }
  };

  // Handle adding a new address
  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:5000/api/users/address', newAddress, {
        headers: { Authorization: `Bearer ${token}` }
      });

      setIsAddingAddress(false);
      setNewAddress({
        street: '',
        city: '',
        state: '',
        zipCode: '',
        country: 'India',
        isDefault: false
      });
      setSuccessMessage('Address added successfully!');
      setTimeout(() => setSuccessMessage(''), 3000);
      fetchAddresses();
    } catch (err) {
      setError('Failed to add address. Please try again.');
      setTimeout(() => setError(''), 3000);
    }
  };

  const handleSetDefaultAddress = async (addressId) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(`http://localhost:5000/api/users/address/${addressId}`, { isDefault: true }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchAddresses();
    } catch (err) {
      setError('Failed to set default address.');
      setTimeout(() => setError(''), 3000);
    }
  };

  const handleDeleteAddress = async (addressId) => {
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:5000/api/users/address/${addressId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchAddresses();
    } catch (err) {
      setError('Failed to delete address.');
      setTimeout(() => setError(''), 3000);
    }
  };

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  const getOrderStatusBadge = (status) => {
    let badgeClass = 'px-2 py-1 text-xs rounded-full ';

    switch (status) {
      case 'placed':
        badgeClass += 'bg-blue-100 text-blue-800';
        break;
      case 'confirmed':
        badgeClass += 'bg-purple-100 text-purple-800';
        break;
      case 'preparing':
        badgeClass += 'bg-yellow-100 text-yellow-800';
        break;
      case 'out_for_delivery':
        badgeClass += 'bg-orange-100 text-orange-800';
        break;
      case 'delivered':
        badgeClass += 'bg-green-100 text-green-800';
        break;
      case 'cancelled':
        badgeClass += 'bg-red-100 text-red-800';
        break;
      default:
        badgeClass += 'bg-gray-100 text-gray-800';
    }

    const readableStatus = status === 'out_for_delivery'
      ? 'Out for delivery'
      : status.charAt(0).toUpperCase() + status.slice(1);

    return <span className={badgeClass}>{readableStatus}</span>;
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {successMessage && (
        <div className="mb-6 bg-green-50 border-l-4 border-green-500 p-4">
          <div className="flex">
            <FaCheck className="h-5 w-5 text-green-500 mr-2" />
            <p className="text-green-700">{successMessage}</p>
          </div>
        </div>
      )}

      {error && (
        <div className="mb-6 bg-red-50 border-l-4 border-red-500 p-4">
          <div className="flex">
            <FaTimes className="h-5 w-5 text-red-500 mr-2" />
            <p className="text-red-700">{error}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow-lg overflow-hidden">
            <div className="bg-gradient-to-r from-orange-500 to-orange-600 px-6 py-4 flex justify-between items-center">
              <h2 className="text-xl font-bold text-white">Personal Information</h2>
              {!isEditing ? (
                <button
                  onClick={() => setIsEditing(true)}
                  className="bg-white text-orange-500 p-2 rounded-full hover:bg-orange-50"
                >
                  <FaEdit />
                </button>
              ) : (
                <button
                  onClick={() => setIsEditing(false)}
                  className="bg-white text-orange-500 p-2 rounded-full hover:bg-orange-50"
                >
                  <FaTimes />
                </button>
              )}
            </div>
            <div className="p-6">
              {isEditing ? (
                <form onSubmit={handleProfileUpdate}>
                  <div className="space-y-4">
                    <div>
                      <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                        Full Name
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <FaUser className="text-gray-400" />
                        </div>
                        <input
                          type="text"
                          id="name"
                          value={profileData.name}
                          onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                          className="pl-10 w-full p-2 border border-gray-300 rounded-md focus:ring-orange-500 focus:border-orange-500"
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                        Email Address
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <FaEnvelope className="text-gray-400" />
                        </div>
                        <input
                          type="email"
                          id="email"
                          value={profileData.email}
                          onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                          className="pl-10 w-full p-2 border border-gray-300 rounded-md focus:ring-orange-500 focus:border-orange-500"
                        />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
                        Phone Number
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <FaPhone className="text-gray-400" />
                        </div>
                        <input
                          type="tel"
                          id="phone"
                          value={profileData.phone}
                          onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                          className="pl-10 w-full p-2 border border-gray-300 rounded-md focus:ring-orange-500 focus:border-orange-500"
                        />
                      </div>
                    </div>
                    <div className="flex justify-end">
                      <button
                        type="submit"
                        className="flex items-center bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-md transition"
                      >
                        <FaSave className="mr-2" />
                        Save Changes
                      </button>
                    </div>
                  </div>
                </form>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-start">
                    <FaUser className="mt-1 mr-3 text-orange-500" />
                    <div>
                      <p className="text-sm font-medium text-gray-500">Full Name</p>
                      <p className="text-gray-900">{profileData.name}</p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <FaEnvelope className="mt-1 mr-3 text-orange-500" />
                    <div>
                      <p className="text-sm font-medium text-gray-500">Email Address</p>
                      <p className="text-gray-900">{profileData.email}</p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <FaPhone className="mt-1 mr-3 text-orange-500" />
                    <div>
                      <p className="text-sm font-medium text-gray-500">Phone Number</p>
                      <p className="text-gray-900">{profileData.phone}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Address Management */}
          <div className="mt-6 bg-white rounded-lg shadow-lg overflow-hidden">
            <div className="bg-gradient-to-r from-orange-500 to-orange-600 px-6 py-4 flex justify-between items-center">
              <h2 className="text-xl font-bold text-white">Delivery Addresses</h2>
              {!isAddingAddress ? (
                <button
                  onClick={() => setIsAddingAddress(true)}
                  className="bg-white text-orange-500 p-2 rounded-full hover:bg-orange-50"
                >
                  <FaPlus />
                </button>
              ) : (
                <button
                  onClick={() => setIsAddingAddress(false)}
                  className="bg-white text-orange-500 p-2 rounded-full hover:bg-orange-50"
                >
                  <FaTimes />
                </button>
              )}
            </div>
            {isAddingAddress ? (
              <div className="p-6">
                <form onSubmit={handleAddAddress}>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                      <label htmlFor="street" className="block text-sm font-medium text-gray-700 mb-1">
                        Street Address
                      </label>
                      <input
                        type="text"
                        id="street"
                        required
                        value={newAddress.street}
                        onChange={(e) => setNewAddress({ ...newAddress, street: e.target.value })}
                        className="w-full p-2 border border-gray-300 rounded-md focus:ring-orange-500 focus:border-orange-500"
                      />
                    </div>
                    <div>
                      <label htmlFor="city" className="block text-sm font-medium text-gray-700 mb-1">
                        City
                      </label>
                      <input
                        type="text"
                        id="city"
                        required
                        value={newAddress.city}
                        onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                        className="w-full p-2 border border-gray-300 rounded-md focus:ring-orange-500 focus:border-orange-500"
                      />
                    </div>
                    <div>
                      <label htmlFor="state" className="block text-sm font-medium text-gray-700 mb-1">
                        State
                      </label>
                      <input
                        type="text"
                        id="state"
                        required
                        value={newAddress.state}
                        onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })}
                        className="w-full p-2 border border-gray-300 rounded-md focus:ring-orange-500 focus:border-orange-500"
                      />
                    </div>
                    <div>
                      <label htmlFor="zipCode" className="block text-sm font-medium text-gray-700 mb-1">
                        ZIP Code
                      </label>
                      <input
                        type="text"
                        id="zipCode"
                        required
                        value={newAddress.zipCode}
                        onChange={(e) => setNewAddress({ ...newAddress, zipCode: e.target.value })}
                        className="w-full p-2 border border-gray-300 rounded-md focus:ring-orange-500 focus:border-orange-500"
                      />
                    </div>
                    <div>
                      <label htmlFor="country" className="block text-sm font-medium text-gray-700 mb-1">
                        Country
                      </label>
                      <input
                        type="text"
                        id="country"
                        required
                        value={newAddress.country}
                        onChange={(e) => setNewAddress({ ...newAddress, country: e.target.value })}
                        className="w-full p-2 border border-gray-300 rounded-md focus:ring-orange-500 focus:border-orange-500"
                      />
                    </div>
                    <div className="md:col-span-2 flex items-center">
                      <input
                        type="checkbox"
                        id="isDefault"
                        checked={newAddress.isDefault}
                        onChange={(e) => setNewAddress({ ...newAddress, isDefault: e.target.checked })}
                        className="h-4 w-4 text-orange-500 focus:ring-orange-500 border-gray-300 rounded"
                      />
                      <label htmlFor="isDefault" className="ml-2 block text-sm text-gray-900">
                        Set as default address
                      </label>
                    </div>
                    <div className="md:col-span-2 flex justify-end">
                      <button
                        type="submit"
                        className="flex items-center bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-md transition"
                      >
                        <FaPlus className="mr-2" />
                        Add Address
                      </button>
                    </div>
                  </div>
                </form>
              </div>
            ) : (
              <div className="p-6">
                {addresses.length > 0 ? (
                  <div className="space-y-4">
                    {addresses.map((address, index) => (
                      <div key={address._id || index} className={`border rounded-md p-4 ${address.isDefault ? 'border-orange-500 bg-orange-50' : 'border-gray-200'}`}>
                        <div className="flex justify-between">
                          <div className="flex items-start">
                            <FaMapMarkerAlt className={`mt-1 mr-2 ${address.isDefault ? 'text-orange-500' : 'text-gray-400'}`} />
                            <div>
                              <div className="flex items-center space-x-2">
                                <p className="font-medium">{address.street}</p>
                                {address.isDefault && (
                                  <span className="bg-orange-100 text-orange-800 text-xs px-2 py-0.5 rounded-full">
                                    Default
                                  </span>
                                )}
                              </div>
                              <p className="text-sm text-gray-600">
                                {address.city}, {address.state}, {address.zipCode}
                              </p>
                              <p className="text-sm text-gray-600">{address.country}</p>
                            </div>
                          </div>
                          <div className="flex space-x-2">
                            {!address.isDefault && (
                              <button
                                onClick={() => handleSetDefaultAddress(address._id)}
                                className="text-blue-500 hover:text-blue-600"
                                title="Set as default"
                              >
                                <FaCheck />
                              </button>
                            )}
                            <button
                              onClick={() => handleDeleteAddress(address._id)}
                              className="text-red-500 hover:text-red-600"
                              title="Delete address"
                            >
                              <FaTrash />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-4">
                    <p className="text-gray-500 mb-4">You haven't added any addresses yet.</p>
                    <button
                      onClick={() => setIsAddingAddress(true)}
                      className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-orange-500 hover:bg-orange-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500"
                    >
                      <FaPlus className="-ml-1 mr-2 h-4 w-4" />
                      Add your first address
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Recent Orders */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow-lg overflow-hidden h-full">
            <div className="bg-gradient-to-r from-orange-500 to-orange-600 px-6 py-4">
              <h2 className="text-xl font-bold text-white">Recent Orders</h2>
            </div>
            <div className="p-6">
              {loading ? (
                <div className="flex items-center justify-center h-40">
                  <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-orange-500"></div>
                </div>
              ) : recentOrders.length > 0 ? (
                <div className="space-y-4">
                  {recentOrders.map(order => (
                    <div key={order._id} className="border border-gray-200 rounded-md p-4">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <p className="font-medium text-gray-800">Order #{order._id.slice(-6).toUpperCase()}</p>
                          <p className="text-xs text-gray-500">{formatDate(order.createdAt)}</p>
                        </div>
                        <div>{getOrderStatusBadge(order.orderStatus)}</div>
                      </div>
                      <div className="mb-2">
                        <p className="text-sm font-medium text-gray-700">{order.restaurant?.name || 'Restaurant'}</p>
                        <p className="text-sm text-gray-600">
                          {order.items?.length} {order.items?.length === 1 ? 'item' : 'items'}
                        </p>
                      </div>
                      <div className="flex justify-between items-center">
                        <p className="font-medium text-gray-900">₹{order.totalAmount?.toFixed(2) || '0.00'}</p>
                        <Link to={`/orders`} className="text-xs text-orange-500 hover:text-orange-600">
                          View Details
                        </Link>
                      </div>
                    </div>
                  ))}
                  <div className="text-center mt-4">
                    <Link
                      to="/orders"
                      className="inline-flex items-center text-orange-500 hover:text-orange-600"
                    >
                      <FaReceipt className="mr-1" /> View All Orders
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="text-center py-10">
                  <FaReceipt className="mx-auto h-10 w-10 text-gray-300" />
                  <p className="mt-2 text-gray-500">No orders yet</p>
                  <Link
                    to="/restaurants"
                    className="mt-4 inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-orange-500 hover:bg-orange-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500"
                  >
                    Browse Restaurants
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;