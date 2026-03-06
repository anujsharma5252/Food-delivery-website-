import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import './App.css'

import Header from './components/layout/Header'
import Footer from './components/layout/Footer'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import RestaurantList from './pages/RestaurantList'
import RestaurantDetail from './pages/RestaurantDetail'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import Profile from './pages/Profile'
import Orders from './pages/Orders'
import NotFound from './pages/NotFound'

import RestaurantDashboard from './pages/RestaurantDashboard'
import RestaurantForm from './pages/RestaurantForm'
import RestaurantMenuManagement from './pages/RestaurantMenuManagement'
import RestaurantOrderManagement from './pages/RestaurantOrderManagement'

import AdminDashboard from './pages/AdminDashboard'

import { AuthProvider } from './context/AuthContext'
import { CartProvider } from './context/CartContext'

const PrivateRoute = ({ element }) => {
  const token = localStorage.getItem('token')
  return token ? element : <Navigate to="/login" replace />
}

function App() {
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setTimeout(() => {
      setLoading(false)
    }, 1000)
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-orange-500"></div>
      </div>
    )
  }

  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          <div className="flex flex-col min-h-screen">
            <Header />
            <main className="flex-grow ">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/restaurants" element={<RestaurantList />} />
                <Route path="/restaurants/:id" element={<RestaurantDetail />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/checkout" element={<PrivateRoute element={<Checkout />} />} />
                <Route path="/profile" element={<PrivateRoute element={<Profile />} />} />
                <Route path="/orders" element={<PrivateRoute element={<Orders />} />} />

                <Route path="/restaurant/dashboard" element={<PrivateRoute element={<RestaurantDashboard />} />} />
                <Route path="/restaurant/create" element={<PrivateRoute element={<RestaurantForm />} />} />
                <Route path="/restaurant/edit/:id" element={<PrivateRoute element={<RestaurantForm />} />} />
                <Route path="/restaurant/menu/:id" element={<PrivateRoute element={<RestaurantMenuManagement />} />} />
                <Route path="/restaurant/orders/:id" element={<PrivateRoute element={<RestaurantOrderManagement />} />} />

                <Route path="/admin/dashboard" element={<PrivateRoute element={<AdminDashboard />} />} />

                <Route path="*" element={<NotFound />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </Router>
      </CartProvider>
    </AuthProvider>
  )
}

export default App
