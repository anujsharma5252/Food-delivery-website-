import { useState, useEffect, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import {
  FaArrowLeft,
  FaCheckCircle,
  FaClock,
  FaTruck,
  FaSearch,
  FaEye,
  FaTimesCircle
} from 'react-icons/fa';

const RestaurantOrderManagement = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [currentOrder, setCurrentOrder] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    if (user && user.role !== 'restaurant' && user.role !== 'admin') {
      navigate('/');
      return;
    }

    const fetchOrders = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('token');

        const response = await axios.get('http://localhost:5000/api/orders', {
          headers: { Authorization: `Bearer ${token}` }
        });

        setOrders(response.data.data);
        setLoading(false);
      } catch (err) {
        console.error('Error fetching orders:', err);
        setError('Failed to load orders. Please try again.');
        setLoading(false);
      }
    };

    if (user) {
      fetchOrders();
    }
  }, [user, navigate]);

  const handleOrderStatusUpdate = async (orderId, newStatus) => {
    try {
      const token = localStorage.getItem('token');

      await axios.put(
        `http://localhost:5000/api/orders/${orderId}/status`,
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Update orders list
      setOrders(orders.map(order =>
        order._id === orderId ? { ...order, orderStatus: newStatus } : order
      ));

      // If in modal, also update current order
      if (currentOrder && currentOrder._id === orderId) {
        setCurrentOrder({ ...currentOrder, orderStatus: newStatus });
      }

    } catch (err) {
      console.error('Error updating order status:', err);
      alert('Failed to update order status. Please try again.');
    }
  };

  const formatDate = (dateString) => {
    const options = {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'placed':
        return <FaClock className="text-yellow-500" />;
      case 'confirmed':
        return <FaCheckCircle className="text-blue-500" />;
      case 'preparing':
        return <FaCheckCircle className="text-indigo-500" />;
      case 'out_for_delivery':
        return <FaTruck className="text-orange-500" />;
      case 'delivered':
        return <FaCheckCircle className="text-green-500" />;
      case 'cancelled':
        return <FaTimesCircle className="text-red-500" />;
      default:
        return <FaClock className="text-gray-500" />;
    }
  };

  const getStatusLabel = (status) => {
    switch (status) {
      case 'placed':
        return 'Placed';
      case 'confirmed':
        return 'Confirmed';
      case 'preparing':
        return 'Preparing';
      case 'out_for_delivery':
        return 'Out for Delivery';
      case 'delivered':
        return 'Delivered';
      case 'cancelled':
        return 'Cancelled';
      default:
        return status;
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case 'placed':
        return 'bg-yellow-100 text-yellow-800';
      case 'confirmed':
        return 'bg-blue-100 text-blue-800';
      case 'preparing':
        return 'bg-indigo-100 text-indigo-800';
      case 'out_for_delivery':
        return 'bg-orange-100 text-orange-800';
      case 'delivered':
        return 'bg-green-100 text-green-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getAvailableStatusUpdates = (currentStatus) => {
    switch (currentStatus) {
      case 'placed':
        return ['confirmed', 'cancelled'];
      case 'confirmed':
        return ['preparing', 'cancelled'];
      case 'preparing':
        return ['out_for_delivery', 'cancelled'];
      case 'out_for_delivery':
        return ['delivered', 'cancelled'];
      case 'delivered':
      case 'cancelled':
        return [];
      default:
        return [];
    }
  };

  const filteredOrders = orders.filter(order => {
    // Apply status filter
    if (filter !== 'all' && order.orderStatus !== filter) {
      return false;
    }

    // Apply search term filter
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      const orderId = order._id.toLowerCase();
      const customerName = order.user?.name?.toLowerCase() || '';

      return orderId.includes(searchLower) || customerName.includes(searchLower);
    }

    return true;
  });

  // Sort orders by date (newest first)
  const sortedOrders = [...filteredOrders].sort((a, b) =>
    new Date(b.createdAt) - new Date(a.createdAt)
  );

  // Open modal with order details
  const openOrderModal = (order) => {
    setCurrentOrder(order);
    setShowModal(true);
  };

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
        <h1 className="text-2xl font-bold mb-4 md:mb-0">Order Management</h1>

        <div className="flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-4">
          {/* Search */}
          <div className="relative">
            <input
              type="text"
              placeholder="Search orders..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 p-2 border rounded-md w-full focus:ring-2 focus:ring-orange-500"
            />
            <FaSearch className="absolute left-3 top-3 text-gray-400" />
          </div>

          {/* Status Filter */}
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="p-2 border rounded-md focus:ring-2 focus:ring-orange-500"
          >
            <option value="all">All Orders</option>
            <option value="placed">New Orders</option>
            <option value="confirmed">Confirmed</option>
            <option value="preparing">Preparing</option>
            <option value="out_for_delivery">Out for Delivery</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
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

      {/* Orders List */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Order ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Customer
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {sortedOrders.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-4 text-center text-gray-500">
                    No orders found
                  </td>
                </tr>
              ) : (
                sortedOrders.map(order => (
                  <tr key={order._id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        #{order._id.slice(-6).toUpperCase()}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {order.user?.name || 'Unknown'}
                      </div>
                      <div className="text-sm text-gray-500">
                        {order.user?.phone || 'No phone'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-500">
                        {formatDate(order.createdAt)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        ₹{order.totalAmount?.toFixed(2)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBadgeClass(order.orderStatus)}`}>
                        {getStatusLabel(order.orderStatus)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <button
                        onClick={() => openOrderModal(order)}
                        className="text-indigo-600 hover:text-indigo-900 flex items-center"
                      >
                        <FaEye className="mr-1" /> View Details
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Detail Modal */}
      {showModal && currentOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-lg max-w-4xl w-full max-h-90vh overflow-y-auto">
            {/* Modal Header */}
            <div className="border-b px-6 py-4 flex justify-between items-center">
              <h3 className="text-lg font-semibold">
                Order #{currentOrder._id.slice(-6).toUpperCase()}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                &times;
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Left column */}
                <div>
                  <h4 className="font-medium mb-2">Order Information</h4>
                  <div className="bg-gray-50 p-4 rounded-md mb-6">
                    <div className="flex items-center mb-2">
                      {getStatusIcon(currentOrder.orderStatus)}
                      <span className={`ml-2 px-2 py-1 rounded-full text-xs font-semibold ${getStatusBadgeClass(currentOrder.orderStatus)}`}>
                        {getStatusLabel(currentOrder.orderStatus)}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500">
                      Placed on {formatDate(currentOrder.createdAt)}
                    </p>
                    <div className="mt-2">
                      <p className="text-sm font-medium">Special Instructions:</p>
                      <p className="text-sm text-gray-600">
                        {currentOrder.specialInstructions || 'None'}
                      </p>
                    </div>
                  </div>

                  <h4 className="font-medium mb-2">Customer Information</h4>
                  <div className="bg-gray-50 p-4 rounded-md mb-6">
                    <p className="font-medium">{currentOrder.user?.name || 'Unknown'}</p>
                    <p className="text-sm text-gray-600">{currentOrder.user?.phone || 'No phone'}</p>
                    <p className="text-sm text-gray-600">{currentOrder.user?.email || 'No email'}</p>
                  </div>

                  <h4 className="font-medium mb-2">Delivery Address</h4>
                  <div className="bg-gray-50 p-4 rounded-md">
                    <p className="text-sm">
                      {currentOrder.deliveryAddress?.street}
                      <br />
                      {currentOrder.deliveryAddress?.city}, {currentOrder.deliveryAddress?.state} {currentOrder.deliveryAddress?.zipCode}
                      <br />
                      {currentOrder.deliveryAddress?.country}
                    </p>
                  </div>
                </div>

                {/* Right column */}
                <div>
                  <h4 className="font-medium mb-2">Order Items</h4>
                  <div className="bg-gray-50 p-4 rounded-md mb-6">
                    <ul className="divide-y divide-gray-200">
                      {currentOrder.items?.map((item, index) => (
                        <li key={index} className="py-3 flex justify-between">
                          <div>
                            <p className="font-medium">
                              {item.quantity} x {item.name || item.food?.name || 'Unknown Item'}
                            </p>
                            {item.food?.isVegetarian && (
                              <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
                                Veg
                              </span>
                            )}
                          </div>
                          <p className="font-medium">₹{(item.price * item.quantity).toFixed(2)}</p>
                        </li>
                      ))}
                    </ul>

                    <div className="border-t mt-4 pt-4">
                      <div className="flex justify-between mb-1">
                        <span className="text-sm text-gray-600">Subtotal:</span>
                        <span>₹{currentOrder.totalAmount?.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between font-medium">
                        <span>Total:</span>
                        <span>₹{currentOrder.totalAmount?.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>

                  <h4 className="font-medium mb-2">Payment Information</h4>
                  <div className="bg-gray-50 p-4 rounded-md mb-6">
                    <p className="mb-1">
                      <span className="font-medium">Method: </span>
                      <span className="capitalize">{currentOrder.paymentDetails?.paymentMethod || 'N/A'}</span>
                    </p>
                    <p>
                      <span className="font-medium">Status: </span>
                      <span className="capitalize">{currentOrder.paymentDetails?.paymentStatus || 'N/A'}</span>
                    </p>
                  </div>

                  {/* Order Status Update buttons */}
                  {getAvailableStatusUpdates(currentOrder.orderStatus).length > 0 && (
                    <div>
                      <h4 className="font-medium mb-2">Update Order Status</h4>
                      <div className="flex flex-wrap gap-2">
                        {getAvailableStatusUpdates(currentOrder.orderStatus).map(status => (
                          <button
                            key={status}
                            onClick={() => handleOrderStatusUpdate(currentOrder._id, status)}
                            className={`px-3 py-2 text-sm font-medium rounded-md ${
                              status === 'cancelled'
                                ? 'bg-red-100 text-red-800 hover:bg-red-200'
                                : 'bg-blue-100 text-blue-800 hover:bg-blue-200'
                            }`}
                          >
                            {status === 'confirmed' && 'Confirm Order'}
                            {status === 'preparing' && 'Start Preparing'}
                            {status === 'out_for_delivery' && 'Send for Delivery'}
                            {status === 'delivered' && 'Mark Delivered'}
                            {status === 'cancelled' && 'Cancel Order'}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="border-t px-6 py-4 flex justify-end">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RestaurantOrderManagement;