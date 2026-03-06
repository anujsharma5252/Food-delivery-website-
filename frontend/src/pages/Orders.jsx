import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import AuthContext from '../context/AuthContext';
import { FaReceipt, FaClock, FaCheckCircle, FaTimes, FaCircle, FaTruck, FaArrowLeft } from 'react-icons/fa';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchOrders = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get(`http://localhost:5000/api/orders`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setOrders(response.data.data);
        setError(null);
      } catch (err) {
        console.error('Error fetching orders:', err);
        setError('Failed to load your orders. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const handleCancelOrder = async (orderId) => {
    if (!window.confirm('Are you sure you want to cancel this order?')) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      await axios.put(
        `${import.meta.env.VITE_API_URL}/api/orders/${orderId}/cancel`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setOrders(orders.map(order =>
        order._id === orderId ? { ...order, status: 'cancelled' } : order
      ));

    } catch (err) {
      console.error('Error cancelling order:', err);
      alert('Failed to cancel order. Please try again.');
    }
  };

  // Function to format date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short'
    }).format(date);
  };

  // Function to get status icon
  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending':
        return <FaClock className="text-yellow-500" />;
      case 'preparing':
        return <FaCircle className="text-blue-500" />;
      case 'ready':
        return <FaCheckCircle className="text-green-500" />;
      case 'delivered':
        return <FaCheckCircle className="text-green-700" />;
      case 'cancelled':
        return <FaTimes className="text-red-500" />;
      case 'out_for_delivery':
        return <FaTruck className="text-blue-600" />;
      default:
        return <FaCircle className="text-gray-400" />;
    }
  };

  // Function to get human-readable status
  const getReadableStatus = (status) => {
    switch (status) {
      case 'pending':
        return 'Pending';
      case 'preparing':
        return 'Preparing';
      case 'ready':
        return 'Ready for pickup';
      case 'delivered':
        return 'Delivered';
      case 'cancelled':
        return 'Cancelled';
      case 'out_for_delivery':
        return 'Out for delivery';
      default:
        return status;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] py-8">
        <FaTimes className="text-5xl text-red-500 mb-4" />
        <h2 className="text-2xl font-semibold text-gray-700 mb-4">Error Loading Orders</h2>
        <p className="text-gray-500 mb-6">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="bg-orange-500 text-white py-2 px-6 rounded-full hover:bg-orange-600 transition"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (orders?.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] py-8">
        <FaReceipt className="text-6xl text-gray-300 mb-4" />
        <h2 className="text-2xl font-semibold text-gray-700 mb-4">No Orders Yet</h2>
        <p className="text-gray-500 mb-6">You haven't placed any orders yet.</p>
        <Link to="/restaurants" className="bg-orange-500 text-white py-3 px-6 rounded-full hover:bg-orange-600 transition">
          Browse Restaurants
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl md:text-3xl font-bold">Your Orders</h1>
        <Link to="/restaurants" className="flex items-center text-orange-500 hover:text-orange-600">
          <FaArrowLeft className="mr-2" /> Order More Food
        </Link>
      </div>

      <div className="space-y-6">
        {orders?.map((order) => (
          <div key={order._id} className="bg-white rounded-lg shadow-md overflow-hidden">
            {/* Order Header */}
            <div className="bg-gray-50 px-6 py-4 border-b">
              <div className="flex flex-col md:flex-row md:justify-between md:items-center">
                <div>
                  <div className="flex items-center">
                    <span className="font-medium text-gray-900">Order #{order._id.slice(-6).toUpperCase()}</span>
                    <div className="ml-3 flex items-center">
                      {getStatusIcon(order.status)}
                      <span className="ml-1 text-sm font-medium text-gray-600">
                        {getReadableStatus(order.status)}
                      </span>
                    </div>
                  </div>
                  <p className="text-sm text-gray-500 mt-1">
                    Placed on {formatDate(order.createdAt)}
                  </p>
                </div>
                <div className="mt-2 md:mt-0">
                  <span className="font-semibold text-gray-900">₹{order.totalAmount.toFixed(2)}</span>
                </div>
              </div>
            </div>

            <div className="px-6 py-4">
              <div className="mb-4">
                <h3 className="font-medium text-gray-900">{order.restaurant.name}</h3>
                <p className="text-sm text-gray-500">{order.restaurant.address?.fullAddress}</p>
              </div>

              <div className="border-t pt-4">
                <h4 className="font-medium text-sm text-gray-700 mb-2">Order Items</h4>
                <div className="space-y-3">
                  {order?.items.map((item, index) => (
                    <div key={index} className="flex justify-between text-sm">
                      <div className="flex items-start">
                        <span className="text-gray-600 mr-1">{item.quantity}x</span>
                        <span>
                          {item.food.name}
                          {item.food.isVegetarian && (
                            <span className="ml-1 inline-flex items-center px-1.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                              Veg
                            </span>
                          )}
                        </span>
                      </div>
                      <span className="text-gray-900">₹{(item.price * item.quantity)}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t mt-4 pt-4">
                <div className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Subtotal</span>
                    <span className="text-gray-900">₹{(order.totalAmount).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Delivery Fee</span>
                    <span className="text-gray-900">₹0</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Tax</span>
                    <span className="text-gray-900">₹0</span>
                  </div>
                  <div className="flex justify-between font-medium mt-2 pt-2 border-t">
                    <span>Total</span>
                    <span>₹{order.totalAmount.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {order.deliveryAddress && (
                <div className="border-t mt-4 pt-4">
                  <h4 className="font-medium text-sm text-gray-700 mb-2">Delivery Address</h4>
                  <p className="text-sm text-gray-600">{order.deliveryAddress?.fullAddress}</p>
                </div>
              )}

              <div className="flex justify-end space-x-3 mt-6">
                {order.status === 'pending' && (
                  <button
                    onClick={() => handleCancelOrder(order._id)}
                    className="px-4 py-2 border border-red-500 text-red-500 rounded hover:bg-red-50 text-sm font-medium"
                  >
                    Cancel Order
                  </button>
                )}
                <button
                  className="px-4 py-2 bg-orange-500 text-white rounded hover:bg-orange-600 text-sm font-medium"
                >
                  Track Order
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Orders;