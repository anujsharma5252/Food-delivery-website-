import { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import CartContext from '../context/CartContext';
import AuthContext from '../context/AuthContext';
import axios from 'axios';
import { FaRegCreditCard, FaClock, FaMapMarkerAlt, FaPhoneAlt } from 'react-icons/fa';

const Checkout = () => {
  const { cartItems, restaurantInfo, getCartTotal, clearCart } = useContext(CartContext);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [paymentMethod, setPaymentMethod] = useState('card');
  const [deliveryAddress, setDeliveryAddress] = useState({
    street: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'India'
  });
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const deliveryFee = 40;
  const taxRate = 0.05;
  const subtotal = getCartTotal();
  const taxes = subtotal * taxRate;
  const totalAmount = subtotal + deliveryFee + taxes;

  useEffect(() => {
    if (user && user.address && user.address.length > 0) {
      const defaultAddress = user.address.find(addr => addr.isDefault) || user.address[0];
      setDeliveryAddress({
        street: defaultAddress.street || '',
        city: defaultAddress.city || '',
        state: defaultAddress.state || '',
        zipCode: defaultAddress.zipCode || '',
        country: defaultAddress.country || 'India'
      });
    }
  }, [user]);

  const handleAddressChange = (e) => {
    setDeliveryAddress({ ...deliveryAddress, [e.target.name]: e.target.value });
  };

  const validateForm = () => {
    if (!deliveryAddress.street || !deliveryAddress.city || !deliveryAddress.zipCode) {
      setError('Please provide a complete delivery address');
      return false;
    }
    return true;
  };

  const handlePlaceOrder = async () => {
    if (!validateForm()) return;

    setIsLoading(true);
    setError(null);

    try {
      const orderData = {
        restaurantId: restaurantInfo._id,
        items: cartItems.map(item => ({
          food: item._id,
          quantity: item.quantity,
          price: item.price,
          name: item.name
        })),
        totalAmount,
        deliveryAddress,
        paymentDetails: {
          paymentMethod
        },
        specialInstructions
      };


      const orderRes = await axios.post('http://localhost:5000/api/orders', orderData, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      });

      const orderId = orderRes.data.data._id;

      if (paymentMethod !== 'cash') {
        const paymentRes = await axios.post('http://localhost:5000/api/payments/create', {
          amount: totalAmount,
          currency: 'INR',
          orderId
        }, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`
          }
        });

        console.log(paymentRes.data)

        const { key, orderId: razorpayOrderId, amount, paymentId } = paymentRes.data.data;

        // Initialize Razorpay
        const options = {
          key,
          amount: amount * 100, // Amount in paisa
          currency: 'INR',
          name: 'QuickBite',
          description: 'Food Delivery Payment',
          order_id: razorpayOrderId,
          handler: async (response) => {
            try {
              // Verify payment
              await axios.post('http://localhost:5000/api/payments/verify', {
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_signature: response.razorpay_signature,
                paymentId
              }, {
                headers: {
                  Authorization: `Bearer ${localStorage.getItem('token')}`
                }
              });

              clearCart();
              navigate('/orders', { state: { success: true, orderId } });
            } catch (error) {
              console.error('Payment verification failed:', error);
              setError('Payment verification failed. Please contact support.');
              setIsLoading(false);
            }
          },
          prefill: {
            name: user?.name || '',
            email: user?.email || '',
            contact: user?.phone || ''
          },
          theme: {
            color: '#f97316'
          }
        };

        const razorpay = new window.Razorpay(options);
        razorpay.open();
      } else {
        clearCart();
        navigate('/orders', { state: { success: true, orderId } });
      }

      setIsLoading(false);
    } catch (error) {
      console.error('Error placing order:', error);
      console.log(error.response)
      setError(error.response?.data?.message || 'Failed to place order. Please try again.');
      setIsLoading(false);
    }
  };

  if (cartItems.length === 0) {
    navigate('/cart');
    return null;
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-2xl md:text-3xl font-bold mb-6">Checkout</h1>

      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          {/* Delivery Address */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-lg font-semibold mb-4 flex items-center">
              <FaMapMarkerAlt className="text-orange-500 mr-2" /> Delivery Address
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Street Address *</label>
                <input
                  type="text"
                  name="street"
                  value={deliveryAddress.street}
                  onChange={handleAddressChange}
                  required
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-orange-500 focus:border-orange-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">City *</label>
                <input
                  type="text"
                  name="city"
                  value={deliveryAddress.city}
                  onChange={handleAddressChange}
                  required
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-orange-500 focus:border-orange-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">State</label>
                <input
                  type="text"
                  name="state"
                  value={deliveryAddress.state}
                  onChange={handleAddressChange}
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-orange-500 focus:border-orange-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">ZIP Code *</label>
                <input
                  type="text"
                  name="zipCode"
                  value={deliveryAddress.zipCode}
                  onChange={handleAddressChange}
                  required
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-orange-500 focus:border-orange-500"
                />
              </div>
            </div>
          </div>

          {/* Contact Information */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-lg font-semibold mb-4 flex items-center">
              <FaPhoneAlt className="text-orange-500 mr-2" /> Contact Information
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                <input
                  type="text"
                  value={user?.name || ''}
                  disabled
                  className="w-full p-2 border border-gray-200 rounded-md bg-gray-50"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                <input
                  type="tel"
                  value={user?.phone || ''}
                  disabled
                  className="w-full p-2 border border-gray-200 rounded-md bg-gray-50"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  value={user?.email || ''}
                  disabled
                  className="w-full p-2 border border-gray-200 rounded-md bg-gray-50"
                />
              </div>
            </div>
          </div>

          {/* Delivery Time */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-lg font-semibold mb-4 flex items-center">
              <FaClock className="text-orange-500 mr-2" /> Delivery Time
            </h2>
            <div className="flex items-center space-x-4">
              <div className="flex items-center">
                <input
                  id="standard"
                  name="deliveryTime"
                  type="radio"
                  checked={true}
                  className="h-4 w-4 text-orange-600 focus:ring-orange-500"
                />
                <label htmlFor="standard" className="ml-2 block text-sm text-gray-700">
                  Standard Delivery (30-45 min)
                </label>
              </div>
            </div>
          </div>

          {/* Special Instructions */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-lg font-semibold mb-4">Special Instructions (Optional)</h2>
            <textarea
              value={specialInstructions}
              onChange={(e) => setSpecialInstructions(e.target.value)}
              rows={3}
              placeholder="Add any special instructions for delivery or food preparation..."
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-orange-500 focus:border-orange-500"
            ></textarea>
          </div>
        </div>

        {/* Order Summary */}
        <div>
          <div className="bg-white rounded-lg shadow-md p-6 sticky top-6">
            <h2 className="text-lg font-semibold mb-4">Order Summary</h2>

            {/* Restaurant */}
            <div className="flex items-center pb-4 mb-4 border-b">
              <img
                src={restaurantInfo?.image || 'https://via.placeholder.com/150'}
                alt={restaurantInfo?.name}
                className="w-12 h-12 object-cover rounded-md"
              />
              <div className="ml-3">
                <h3 className="font-medium">{restaurantInfo?.name}</h3>
                <p className="text-sm text-gray-500">{cartItems.length} {cartItems.length === 1 ? 'item' : 'items'}</p>
              </div>
            </div>

            {/* Items */}
            <div className="space-y-3 mb-4">
              {cartItems.map((item) => (
                <div key={item._id} className="flex justify-between text-sm">
                  <span>{item.quantity}x {item.name}</span>
                  <span>₹{(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>

            {/* Costs */}
            <div className="space-y-2 border-t pt-4">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Subtotal</span>
                <span>₹{subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Delivery Fee</span>
                <span>₹{deliveryFee.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Taxes (5%)</span>
                <span>₹{taxes.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-semibold text-base pt-2 border-t mt-2">
                <span>Total</span>
                <span>₹{totalAmount.toFixed(2)}</span>
              </div>
            </div>

            {/* Payment Method */}
            <div className="mt-6 mb-6">
              <h3 className="font-medium mb-3 flex items-center">
                <FaRegCreditCard className="text-orange-500 mr-2" /> Payment Method
              </h3>
              <div className="space-y-2">
                <div className="flex items-center">
                  <input
                    id="card"
                    name="paymentMethod"
                    type="radio"
                    value="card"
                    checked={paymentMethod === 'card'}
                    onChange={() => setPaymentMethod('card')}
                    className="h-4 w-4 text-orange-600 focus:ring-orange-500"
                  />
                  <label htmlFor="card" className="ml-2 block text-sm text-gray-700">
                    Credit/Debit Card
                  </label>
                </div>
                <div className="flex items-center">
                  <input
                    id="upi"
                    name="paymentMethod"
                    type="radio"
                    value="upi"
                    checked={paymentMethod === 'upi'}
                    onChange={() => setPaymentMethod('upi')}
                    className="h-4 w-4 text-orange-600 focus:ring-orange-500"
                  />
                  <label htmlFor="upi" className="ml-2 block text-sm text-gray-700">
                    UPI
                  </label>
                </div>
                <div className="flex items-center">
                  <input
                    id="cash"
                    name="paymentMethod"
                    type="radio"
                    value="cash"
                    checked={paymentMethod === 'cash'}
                    onChange={() => setPaymentMethod('cash')}
                    className="h-4 w-4 text-orange-600 focus:ring-orange-500"
                  />
                  <label htmlFor="cash" className="ml-2 block text-sm text-gray-700">
                    Cash on Delivery
                  </label>
                </div>
              </div>
            </div>

            <button
              onClick={handlePlaceOrder}
              disabled={isLoading}
              className="w-full bg-orange-500 text-white py-3 px-4 rounded-md hover:bg-orange-600 transition disabled:opacity-70"
            >
              {isLoading ? 'Processing...' : 'Place Order'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;