const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');

const Restaurant = require('./models/restaurant.model');
const Food = require('./models/food.model');
const User = require('./models/user.model');

dotenv.config();

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected for seeding...'))
  .catch(err => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });

const restaurants = [
  {
    name: 'Spice Garden',
    description: 'Authentic Indian cuisine featuring a wide variety of regional dishes, from creamy North Indian curries to spicy South Indian dosas.',
    cuisine: ['Indian', 'Vegetarian', 'Curry'],
    address: {
      street: '42 Curry Lane',
      city: 'Mumbai',
      state: 'Maharashtra',
      zipCode: '400001',
      country: 'India',
      coordinates: {
        lat: 19.0760,
        lng: 72.8777
      }
    },
    phone: '+91 9876543210',
    email: 'info@spicegarden.com',
    rating: 4.7,
    reviewCount: 128,
    image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
    openingHours: {
      monday: { open: '11:00', close: '22:00' },
      tuesday: { open: '11:00', close: '22:00' },
      wednesday: { open: '11:00', close: '22:00' },
      thursday: { open: '11:00', close: '22:00' },
      friday: { open: '11:00', close: '23:00' },
      saturday: { open: '11:00', close: '23:00' },
      sunday: { open: '12:00', close: '22:00' }
    },
    isActive: true
  },
  {
    name: 'Pasta Paradise',
    description: 'Authentic Italian restaurant specializing in handmade pasta and wood-fired pizzas using imported ingredients from Italy.',
    cuisine: ['Italian', 'Pizza', 'Pasta'],
    address: {
      street: '78 Little Italy Street',
      city: 'Delhi',
      state: 'Delhi',
      zipCode: '110001',
      country: 'India',
      coordinates: {
        lat: 28.6139,
        lng: 77.2090
      }
    },
    phone: '+91 8765432109',
    email: 'hello@pastaparadise.com',
    rating: 4.5,
    reviewCount: 94,
    image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
    openingHours: {
      monday: { open: '12:00', close: '22:00' },
      tuesday: { open: '12:00', close: '22:00' },
      wednesday: { open: '12:00', close: '22:00' },
      thursday: { open: '12:00', close: '22:00' },
      friday: { open: '12:00', close: '23:30' },
      saturday: { open: '12:00', close: '23:30' },
      sunday: { open: '12:00', close: '22:00' }
    },
    isActive: true
  },
  {
    name: 'Burger Bliss',
    description: 'Premium burger joint serving gourmet burgers with house-made sauces and locally sourced ingredients. Known for creative combinations and craft beers.',
    cuisine: ['American', 'Fast Food', 'Burgers'],
    address: {
      street: '101 Burger Avenue',
      city: 'Bangalore',
      state: 'Karnataka',
      zipCode: '560001',
      country: 'India',
      coordinates: {
        lat: 12.9716,
        lng: 77.5946
      }
    },
    phone: '+91 7654321098',
    email: 'eat@burgerbliss.com',
    rating: 4.3,
    reviewCount: 156,
    image: 'https://images.unsplash.com/photo-1550547660-d9450f859349?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
    openingHours: {
      monday: { open: '11:00', close: '23:00' },
      tuesday: { open: '11:00', close: '23:00' },
      wednesday: { open: '11:00', close: '23:00' },
      thursday: { open: '11:00', close: '23:00' },
      friday: { open: '11:00', close: '01:00' },
      saturday: { open: '11:00', close: '01:00' },
      sunday: { open: '12:00', close: '23:00' }
    },
    isActive: true
  },
  {
    name: 'Sushi Master',
    description: 'Premium Japanese restaurant specializing in authentic sushi, sashimi and other traditional dishes prepared by master chefs from Japan.',
    cuisine: ['Japanese', 'Sushi', 'Asian'],
    address: {
      street: '22 Orient Plaza',
      city: 'Chennai',
      state: 'Tamil Nadu',
      zipCode: '600001',
      country: 'India',
      coordinates: {
        lat: 13.0827,
        lng: 80.2707
      }
    },
    phone: '+91 6543210987',
    email: 'info@sushimaster.com',
    rating: 4.8,
    reviewCount: 87,
    image: 'https://images.unsplash.com/photo-1553621042-f6e147245754?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
    openingHours: {
      monday: { open: '12:30', close: '22:30' },
      tuesday: { open: '12:30', close: '22:30' },
      wednesday: { open: '12:30', close: '22:30' },
      thursday: { open: '12:30', close: '22:30' },
      friday: { open: '12:30', close: '23:30' },
      saturday: { open: '12:30', close: '23:30' },
      sunday: { open: '13:00', close: '22:00' }
    },
    isActive: true
  },
  {
    name: 'Thai Delight',
    description: 'Authentic Thai cuisine featuring fresh ingredients, aromatic herbs, and the perfect balance of sweet, sour, salty, and spicy flavors.',
    cuisine: ['Thai', 'Asian', 'Spicy'],
    address: {
      street: '56 Asian Avenue',
      city: 'Kolkata',
      state: 'West Bengal',
      zipCode: '700001',
      country: 'India',
      coordinates: {
        lat: 22.5726,
        lng: 88.3639
      }
    },
    phone: '+91 5432109876',
    email: 'contact@thaidelight.com',
    rating: 4.4,
    reviewCount: 103,
    image: 'https://images.unsplash.com/photo-1559925393-8be0ec4767c8?ixlib=rb-1.2.1&auto=format&fit=crop&w=1351&q=80',
    openingHours: {
      monday: { open: '11:30', close: '22:00' },
      tuesday: { open: '11:30', close: '22:00' },
      wednesday: { open: '11:30', close: '22:00' },
      thursday: { open: '11:30', close: '22:00' },
      friday: { open: '11:30', close: '23:00' },
      saturday: { open: '11:30', close: '23:00' },
      sunday: { open: '12:30', close: '22:00' }
    },
    isActive: true
  },
  {
    name: 'Mediterranean Magic',
    description: 'Healthy Mediterranean cuisine featuring fresh ingredients, olive oil, whole grains, and lean proteins for a delicious and nutritious dining experience.',
    cuisine: ['Mediterranean', 'Healthy', 'Greek'],
    address: {
      street: '89 Olive Street',
      city: 'Hyderabad',
      state: 'Telangana',
      zipCode: '500001',
      country: 'India',
      coordinates: {
        lat: 17.3850,
        lng: 78.4867
      }
    },
    phone: '+91 4321098765',
    email: 'hello@medmagic.com',
    rating: 4.6,
    reviewCount: 75,
    image: 'https://images.unsplash.com/photo-1544148103-0773bf10d330?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
    openingHours: {
      monday: { open: '10:30', close: '21:30' },
      tuesday: { open: '10:30', close: '21:30' },
      wednesday: { open: '10:30', close: '21:30' },
      thursday: { open: '10:30', close: '21:30' },
      friday: { open: '10:30', close: '22:30' },
      saturday: { open: '10:30', close: '22:30' },
      sunday: { open: '11:00', close: '21:30' }
    },
    isActive: true
  },
  {
    name: 'Taco Fiesta',
    description: 'Authentic Mexican restaurant specializing in street-style tacos, enchiladas, and fresh guacamole, with a wide selection of tequilas and margaritas.',
    cuisine: ['Mexican', 'Tacos', 'Latin American'],
    address: {
      street: '123 Spice Street',
      city: 'Pune',
      state: 'Maharashtra',
      zipCode: '411001',
      country: 'India',
      coordinates: {
        lat: 18.5204,
        lng: 73.8567
      }
    },
    phone: '+91 3210987654',
    email: 'hola@tacofiesta.com',
    rating: 4.2,
    reviewCount: 112,
    image: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
    openingHours: {
      monday: { open: '12:00', close: '22:00' },
      tuesday: { open: '12:00', close: '22:00' },
      wednesday: { open: '12:00', close: '22:00' },
      thursday: { open: '12:00', close: '22:00' },
      friday: { open: '12:00', close: '23:30' },
      saturday: { open: '12:00', close: '23:30' },
      sunday: { open: '12:00', close: '22:00' }
    },
    isActive: true
  },
  {
    name: 'Golden Dragon',
    description: 'Premier Chinese restaurant offering a blend of traditional and modern Chinese cuisine, from dim sum to Peking duck, in an elegant setting.',
    cuisine: ['Chinese', 'Asian', 'Dim Sum'],
    address: {
      street: '88 Dragon Lane',
      city: 'Ahmedabad',
      state: 'Gujarat',
      zipCode: '380001',
      country: 'India',
      coordinates: {
        lat: 23.0225,
        lng: 72.5714
      }
    },
    phone: '+91 2109876543',
    email: 'info@goldendragon.com',
    rating: 4.5,
    reviewCount: 134,
    image: 'https://images.unsplash.com/photo-1525648199074-cee30ba79a4a?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
    openingHours: {
      monday: { open: '11:30', close: '22:30' },
      tuesday: { open: '11:30', close: '22:30' },
      wednesday: { open: '11:30', close: '22:30' },
      thursday: { open: '11:30', close: '22:30' },
      friday: { open: '11:30', close: '23:00' },
      saturday: { open: '11:30', close: '23:00' },
      sunday: { open: '12:00', close: '22:30' }
    },
    isActive: true
  }
];

const foodCategories = {
  'Spice Garden': [
    {
      name: 'Butter Chicken',
      description: 'Tender chicken cooked in a creamy tomato sauce with butter and spices',
      price: 300,
      category: 'Main Course',
      isVegetarian: false,
      image: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
      ingredients: ['chicken', 'tomato', 'butter', 'cream', 'spices'],
      preparationTime: 25,
      isAvailable: true,
      rating: 4.8,
      reviewCount: 56
    },
    {
      name: 'Paneer Tikka',
      description: 'Chunks of paneer marinated with spices and grilled in a tandoor',
      price: 250,
      category: 'Starters',
      isVegetarian: true,
      image: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
      ingredients: ['paneer', 'yogurt', 'spices', 'bell peppers', 'onions'],
      preparationTime: 20,
      isAvailable: true,
      rating: 4.7,
      reviewCount: 42
    },
    {
      name: 'Dal Makhani',
      description: 'Black lentils and kidney beans cooked with butter and cream',
      price: 200,
      category: 'Main Course',
      isVegetarian: true,
      image: 'https://images.unsplash.com/photo-1626108790326-91b8b166d98a?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
      ingredients: ['black lentils', 'kidney beans', 'butter', 'cream', 'spices'],
      preparationTime: 30,
      isAvailable: true,
      rating: 4.6,
      reviewCount: 38
    },
    {
      name: 'Chicken Biryani',
      description: 'Fragrant basmati rice cooked with marinated chicken and aromatic spices',
      price: 320,
      category: 'Main Course',
      isVegetarian: false,
      image: 'https://images.unsplash.com/photo-1633945274405-b6c8069d7d4c?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
      ingredients: ['basmati rice', 'chicken', 'onions', 'spices', 'herbs'],
      preparationTime: 35,
      isAvailable: true,
      rating: 4.9,
      reviewCount: 67
    }
  ],
  'Pasta Paradise': [
    {
      name: 'Spaghetti Carbonara',
      description: 'Classic Italian pasta with eggs, cheese, pancetta, and black pepper',
      price: 280,
      category: 'Pasta',
      isVegetarian: false,
      image: 'https://images.unsplash.com/photo-1600803907087-f56d462fd26b?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
      ingredients: ['spaghetti', 'eggs', 'pecorino cheese', 'pancetta', 'black pepper'],
      preparationTime: 20,
      isAvailable: true,
      rating: 4.6,
      reviewCount: 48
    },
    {
      name: 'Margherita Pizza',
      description: 'Traditional pizza with tomato sauce, mozzarella, and fresh basil',
      price: 240,
      category: 'Pizza',
      isVegetarian: true,
      image: 'https://images.unsplash.com/photo-1604068549290-dea0e4a305ca?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
      ingredients: ['pizza dough', 'tomato sauce', 'mozzarella', 'basil', 'olive oil'],
      preparationTime: 15,
      isAvailable: true,
      rating: 4.5,
      reviewCount: 52
    },
    {
      name: 'Mushroom Risotto',
      description: 'Creamy Italian rice dish with mushrooms, parmesan, and white wine',
      price: 260,
      category: 'Rice',
      isVegetarian: true,
      image: 'https://images.unsplash.com/photo-1476124369491-e7addf5db371?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
      ingredients: ['arborio rice', 'mushrooms', 'parmesan', 'white wine', 'butter'],
      preparationTime: 30,
      isAvailable: true,
      rating: 4.4,
      reviewCount: 36
    },
    {
      name: 'Tiramisu',
      description: 'Classic Italian dessert with coffee-soaked ladyfingers and mascarpone cream',
      price: 180,
      category: 'Dessert',
      isVegetarian: true,
      image: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
      ingredients: ['ladyfingers', 'mascarpone', 'coffee', 'eggs', 'cocoa powder'],
      preparationTime: 15,
      isAvailable: true,
      rating: 4.7,
      reviewCount: 45
    }
  ],
  'Burger Bliss': [
    {
      name: 'Classic Cheeseburger',
      description: 'Juicy beef patty with cheddar cheese, lettuce, tomato, and special sauce',
      price: 220,
      category: 'Burgers',
      isVegetarian: false,
      image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
      ingredients: ['beef patty', 'cheddar cheese', 'lettuce', 'tomato', 'special sauce'],
      preparationTime: 15,
      isAvailable: true,
      rating: 4.4,
      reviewCount: 62
    },
    {
      name: 'BBQ Bacon Burger',
      description: 'Beef patty topped with crispy bacon, cheddar, onion rings, and BBQ sauce',
      price: 260,
      category: 'Burgers',
      isVegetarian: false,
      image: 'https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
      ingredients: ['beef patty', 'bacon', 'cheddar cheese', 'onion rings', 'BBQ sauce'],
      preparationTime: 18,
      isAvailable: true,
      rating: 4.6,
      reviewCount: 55
    },
    {
      name: 'Veggie Burger',
      description: 'Plant-based patty with avocado, sprouts, and vegan mayo on a whole grain bun',
      price: 200,
      category: 'Burgers',
      isVegetarian: true,
      isVegan: true,
      image: 'https://images.unsplash.com/photo-1585238342024-78d387f4a707?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
      ingredients: ['plant-based patty', 'avocado', 'sprouts', 'vegan mayo', 'whole grain bun'],
      preparationTime: 15,
      isAvailable: true,
      rating: 4.3,
      reviewCount: 38
    },
    {
      name: 'Loaded Fries',
      description: 'Crispy fries topped with cheese sauce, bacon bits, jalapeños, and sour cream',
      price: 150,
      category: 'Sides',
      isVegetarian: false,
      image: 'https://images.unsplash.com/photo-1576107232684-1279f390859f?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
      ingredients: ['french fries', 'cheese sauce', 'bacon bits', 'jalapeños', 'sour cream'],
      preparationTime: 12,
      isAvailable: true,
      rating: 4.5,
      reviewCount: 47
    }
  ],
  'Sushi Master': [
    {
      name: 'Salmon Nigiri (2 pcs)',
      description: 'Fresh salmon slices on seasoned rice',
      price: 180,
      category: 'Nigiri',
      isVegetarian: false,
      image: 'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
      ingredients: ['salmon', 'sushi rice', 'wasabi'],
      preparationTime: 10,
      isAvailable: true,
      rating: 4.8,
      reviewCount: 42
    },
    {
      name: 'California Roll (8 pcs)',
      description: 'Inside-out roll with crab, avocado, and cucumber',
      price: 220,
      category: 'Maki',
      isVegetarian: false,
      image: 'https://images.unsplash.com/photo-1559410545-0bdcd187e32a?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
      ingredients: ['crab', 'avocado', 'cucumber', 'sushi rice', 'nori'],
      preparationTime: 15,
      isAvailable: true,
      rating: 4.5,
      reviewCount: 56
    },
    {
      name: 'Vegetable Tempura',
      description: 'Assorted vegetables deep-fried in a light batter',
      price: 160,
      category: 'Appetizers',
      isVegetarian: true,
      image: 'https://images.unsplash.com/photo-1615361200141-f45040f367be?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
      ingredients: ['assorted vegetables', 'tempura batter', 'dipping sauce'],
      preparationTime: 12,
      isAvailable: true,
      rating: 4.4,
      reviewCount: 28
    },
    {
      name: 'Sashimi Platter',
      description: 'Assortment of fresh raw fish slices: tuna, salmon, yellowtail, and white fish',
      price: 400,
      category: 'Sashimi',
      isVegetarian: false,
      image: 'https://images.unsplash.com/photo-1534256958597-7fe685cbd745?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
      ingredients: ['tuna', 'salmon', 'yellowtail', 'white fish', 'wasabi'],
      preparationTime: 15,
      isAvailable: true,
      rating: 4.9,
      reviewCount: 38
    }
  ],
  'Thai Delight': [
    {
      name: 'Pad Thai',
      description: 'Stir-fried rice noodles with eggs, tofu, bean sprouts, and peanuts',
      price: 240,
      category: 'Noodles',
      isVegetarian: false,
      image: 'https://images.unsplash.com/photo-1559314809-0d155014e29e?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
      ingredients: ['rice noodles', 'eggs', 'tofu', 'bean sprouts', 'peanuts'],
      preparationTime: 15,
      isAvailable: true,
      rating: 4.5,
      reviewCount: 58
    },
    {
      name: 'Green Curry with Chicken',
      description: 'Spicy curry with chicken, bamboo shoots, and Thai basil in coconut milk',
      price: 280,
      category: 'Curries',
      isVegetarian: false,
      image: 'https://images.unsplash.com/photo-1455619452474-d2be8b1e70cd?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
      ingredients: ['chicken', 'green curry paste', 'coconut milk', 'bamboo shoots', 'Thai basil'],
      preparationTime: 20,
      isAvailable: true,
      rating: 4.7,
      reviewCount: 45
    },
    {
      name: 'Som Tum (Papaya Salad)',
      description: 'Spicy green papaya salad with tomatoes, beans, peanuts, and lime dressing',
      price: 180,
      category: 'Salads',
      isVegetarian: true,
      image: 'https://images.unsplash.com/photo-1625398407796-82650a8c9a05?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
      ingredients: ['green papaya', 'tomatoes', 'long beans', 'peanuts', 'lime'],
      preparationTime: 12,
      isAvailable: true,
      rating: 4.4,
      reviewCount: 32
    },
    {
      name: 'Mango Sticky Rice',
      description: 'Sweet sticky rice served with fresh mango and coconut cream',
      price: 150,
      category: 'Dessert',
      isVegetarian: true,
      image: 'https://images.unsplash.com/photo-1621303837174-89787a7d4729?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
      ingredients: ['sticky rice', 'mango', 'coconut milk', 'sugar', 'salt'],
      preparationTime: 10,
      isAvailable: true,
      rating: 4.8,
      reviewCount: 49
    }
  ],
  'Mediterranean Magic': [
    {
      name: 'Greek Salad',
      description: 'Fresh salad with tomatoes, cucumbers, olives, feta cheese, and olive oil',
      price: 200,
      category: 'Salads',
      isVegetarian: true,
      image: 'https://images.unsplash.com/photo-1599021456807-25db0f974333?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
      ingredients: ['tomatoes', 'cucumbers', 'olives', 'feta cheese', 'olive oil'],
      preparationTime: 10,
      isAvailable: true,
      rating: 4.6,
      reviewCount: 38
    },
    {
      name: 'Hummus with Pita',
      description: 'Creamy chickpea dip served with warm pita bread',
      price: 160,
      category: 'Appetizers',
      isVegetarian: true,
      isVegan: true,
      image: 'https://images.unsplash.com/photo-1590379261924-43cc3fe0b269?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
      ingredients: ['chickpeas', 'tahini', 'lemon juice', 'olive oil', 'pita bread'],
      preparationTime: 8,
      isAvailable: true,
      rating: 4.7,
      reviewCount: 42
    },
    {
      name: 'Grilled Lamb Souvlaki',
      description: 'Marinated lamb skewers with tzatziki sauce and Greek salad',
      price: 320,
      category: 'Main Course',
      isVegetarian: false,
      image: 'https://images.unsplash.com/photo-1625937288147-3e629dfe9e91?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
      ingredients: ['lamb', 'olive oil', 'lemon juice', 'herbs', 'tzatziki sauce'],
      preparationTime: 25,
      isAvailable: true,
      rating: 4.8,
      reviewCount: 56
    },
    {
      name: 'Baklava',
      description: 'Sweet pastry made of layers of filo filled with nuts and honey',
      price: 130,
      category: 'Dessert',
      isVegetarian: true,
      image: 'https://images.unsplash.com/photo-1519676867240-f03562e64548?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
      ingredients: ['filo pastry', 'nuts', 'honey', 'cinnamon', 'butter'],
      preparationTime: 10,
      isAvailable: true,
      rating: 4.5,
      reviewCount: 34
    }
  ],
  'Taco Fiesta': [
    {
      name: 'Beef Tacos (3 pcs)',
      description: 'Corn tortillas with seasoned beef, onions, cilantro, and salsa',
      price: 220,
      category: 'Tacos',
      isVegetarian: false,
      image: 'https://images.unsplash.com/photo-1599974579688-8dbdd335c77f?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
      ingredients: ['corn tortillas', 'beef', 'onions', 'cilantro', 'salsa'],
      preparationTime: 15,
      isAvailable: true,
      rating: 4.5,
      reviewCount: 64
    },
    {
      name: 'Chicken Quesadilla',
      description: 'Flour tortilla filled with grilled chicken, cheese, and peppers',
      price: 240,
      category: 'Quesadillas',
      isVegetarian: false,
      image: 'https://images.unsplash.com/photo-1618040996337-56904b7850b4?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
      ingredients: ['flour tortilla', 'chicken', 'cheese', 'bell peppers', 'onions'],
      preparationTime: 18,
      isAvailable: true,
      rating: 4.3,
      reviewCount: 52
    },
    {
      name: 'Guacamole with Chips',
      description: 'Fresh avocado dip with onions, tomatoes, and lime, served with tortilla chips',
      price: 180,
      category: 'Appetizers',
      isVegetarian: true,
      isVegan: true,
      image: 'https://images.unsplash.com/photo-1604544231038-e885c7cfa886?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
      ingredients: ['avocados', 'onions', 'tomatoes', 'lime', 'tortilla chips'],
      preparationTime: 10,
      isAvailable: true,
      rating: 4.7,
      reviewCount: 48
    },
    {
      name: 'Churros with Chocolate',
      description: 'Fried dough pastry with cinnamon sugar and chocolate dipping sauce',
      price: 140,
      category: 'Dessert',
      isVegetarian: true,
      image: 'https://images.unsplash.com/photo-1624110061223-0608d2469ae7?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
      ingredients: ['flour', 'sugar', 'cinnamon', 'chocolate', 'oil'],
      preparationTime: 15,
      isAvailable: true,
      rating: 4.6,
      reviewCount: 38
    }
  ],
  'Golden Dragon': [
    {
      name: 'Kung Pao Chicken',
      description: 'Spicy stir-fried chicken with peanuts, vegetables, and chili peppers',
      price: 260,
      category: 'Main Course',
      isVegetarian: false,
      image: 'https://images.unsplash.com/photo-1525755662778-989d0524087e?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
      ingredients: ['chicken', 'peanuts', 'vegetables', 'chili peppers', 'soy sauce'],
      preparationTime: 20,
      isAvailable: true,
      rating: 4.6,
      reviewCount: 58
    },
    {
      name: 'Vegetable Spring Rolls (4 pcs)',
      description: 'Crispy rolls filled with mixed vegetables and served with sweet chili sauce',
      price: 160,
      category: 'Appetizers',
      isVegetarian: true,
      isVegan: true,
      image: 'https://images.unsplash.com/photo-1515669097368-22e68427d265?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
      ingredients: ['spring roll wrappers', 'cabbage', 'carrots', 'mushrooms', 'bean sprouts'],
      preparationTime: 15,
      isAvailable: true,
      rating: 4.4,
      reviewCount: 42
    },
    {
      name: 'Peking Duck',
      description: 'Roasted duck served with thin pancakes, scallions, cucumber, and hoisin sauce',
      price: 450,
      category: 'Signature Dishes',
      isVegetarian: false,
      image: 'https://images.unsplash.com/photo-1518492104633-130d0cc84637?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
      ingredients: ['duck', 'pancakes', 'scallions', 'cucumber', 'hoisin sauce'],
      preparationTime: 40,
      isAvailable: true,
      rating: 4.9,
      reviewCount: 46
    },
    {
      name: 'Fried Rice with Vegetables',
      description: 'Stir-fried rice with mixed vegetables, eggs, and soy sauce',
      price: 180,
      category: 'Rice & Noodles',
      isVegetarian: true,
      image: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?ixlib=rb-1.2.1&auto=format&fit=crop&w=1350&q=80',
      ingredients: ['rice', 'mixed vegetables', 'eggs', 'soy sauce', 'sesame oil'],
      preparationTime: 15,
      isAvailable: true,
      rating: 4.3,
      reviewCount: 52
    }
  ]
};

async function seedData() {
  try {
    await Restaurant.deleteMany();
    await Food.deleteMany();

    console.log('Previous data cleared...');

    const adminExists = await User.findOne({ email: 'admin@quickbite.com' });

    if (!adminExists) {

      await User.create({
        name: 'Admin User',
        email: 'admin@quickbite.com',
        password: "admin123",
        phone: '9876543210',
        role: 'admin'
      });
      console.log('Admin user created');
    }

    const ownerExists = await User.findOne({ email: 'owner@quickbite.com' });
    let ownerId;

    if (!ownerExists) {
      const owner = await User.create({
        name: 'Restaurant Owner',
        email: 'owner@quickbite.com',
        password: "owner123",
        phone: '9876543211',
        role: 'restaurant'
      });
      ownerId = owner._id;
      console.log('Restaurant owner user created');
    } else {
      ownerId = ownerExists._id;
    }

    console.log('Seeding restaurants...');
    for (const restaurant of restaurants) {
      restaurant.owner = ownerId;

      const createdRestaurant = await Restaurant.create(restaurant);
      console.log(`Created restaurant: ${restaurant.name}`);

      if (foodCategories[restaurant.name]) {
        for (const food of foodCategories[restaurant.name]) {
          food.restaurant = createdRestaurant._id;
          await Food.create(food);
        }
        console.log(`Added ${foodCategories[restaurant.name].length} food items to ${restaurant.name}`);
      }
    }

    console.log('Database seeding completed successfully');
    process.exit();
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
}

seedData();