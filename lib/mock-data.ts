import type { User, Restaurant, FoodItem, Order, Admin } from "./types"

export const mockUsers: User[] = [
  {
    id: "1",
    email: "harshithapoojari123@gmail.com",
    phone: "+919876543210",
    nickname: "harshi",
    isActive: true,
    createdAt: new Date("2024-01-15"),
    addresses: [
      {
        id: "addr1",
        userId: "1",
        type: "home",
        street: "123, MG Road",
        city: "Bangalore",
        state: "Karnataka",
        pincode: "560001",
        landmark: "Near Metro Station",
        isDefault: true,
      },
    ],
  },
  {
    id: "2",
    email: "priya.patel@gmail.com",
    phone: "+919876543211",
    nickname: "Priya",
    isActive: true,
    createdAt: new Date("2024-02-10"),
    addresses: [
      {
        id: "addr2",
        userId: "2",
        type: "home",
        street: "456, Linking Road",
        city: "Mumbai",
        state: "Maharashtra",
        pincode: "400050",
        landmark: "Opposite Mall",
        isDefault: true,
      },
    ],
  },
  {
    id: "3",
    email: "amit.kumar@gmail.com",
    phone: "+919876543212",
    nickname: "Amit",
    isActive: false,
    createdAt: new Date("2024-01-20"),
    addresses: [],
  },
]

export const mockAdmins: Admin[] = [
  {
    id: "admin1",
    userId: "admin123",
    password: "admin@123",
  },
]

export const mockRestaurants: Restaurant[] = [
  {
    id: "rest1",
    name: "Punjabi Dhaba",
    image: "/punjabi-restaurant-exterior.jpg",
    cuisine: ["North Indian", "Punjabi"],
    rating: 4.3,
    deliveryTime: "25-30 mins",
    deliveryFee: 25,
    isActive: true,
    address: "Connaught Place, New Delhi",
  },
  {
    id: "rest2",
    name: "South Spice",
    image: "/south-indian-restaurant.png",
    cuisine: ["South Indian", "Tamil"],
    rating: 4.5,
    deliveryTime: "20-25 mins",
    deliveryFee: 20,
    isActive: true,
    address: "T. Nagar, Chennai",
  },
  {
    id: "rest3",
    name: "Mumbai Street Food",
    image: "/mumbai-street-food-stall.jpg",
    cuisine: ["Street Food", "Maharashtrian"],
    rating: 4.1,
    deliveryTime: "15-20 mins",
    deliveryFee: 15,
    isActive: true,
    address: "Juhu Beach, Mumbai",
  },
  {
    id: "rest4",
    name: "Bengali Delights",
    image: "/bengali-restaurant.jpg",
    cuisine: ["Bengali", "Sweets"],
    rating: 4.4,
    deliveryTime: "30-35 mins",
    deliveryFee: 30,
    isActive: true,
    address: "Park Street, Kolkata",
  },
  {
    id: "rest5",
    name: "Rajasthani Thali",
    image: "/rajasthani-thali-restaurant.jpg",
    cuisine: ["Rajasthani", "Vegetarian"],
    rating: 4.2,
    deliveryTime: "35-40 mins",
    deliveryFee: 35,
    isActive: true,
    address: "City Palace Road, Jaipur",
  },
]

export const mockFoodItems: FoodItem[] = [
  // Punjabi Dhaba items
  {
    id: "food1",
    restaurantId: "rest1",
    name: "Butter Chicken",
    description: "Creamy tomato-based curry with tender chicken pieces",
    price: 320,
    image: "/butter-chicken-curry.png",
    category: "Main Course",
    isVeg: false,
    isAvailable: true,
    rating: 4.5,
  },
  {
    id: "food2",
    restaurantId: "rest1",
    name: "Dal Makhani",
    description: "Rich and creamy black lentils cooked overnight",
    price: 280,
    image: "/dal-makhani-curry.jpg",
    category: "Main Course",
    isVeg: true,
    isAvailable: true,
    rating: 4.3,
  },
  {
    id: "food3",
    restaurantId: "rest1",
    name: "Garlic Naan",
    description: "Soft bread topped with garlic and butter",
    price: 80,
    image: "/garlic-naan.png",
    category: "Bread",
    isVeg: true,
    isAvailable: true,
    rating: 4.4,
  },
  // South Spice items
  {
    id: "food4",
    restaurantId: "rest2",
    name: "Masala Dosa",
    description: "Crispy crepe filled with spiced potato filling",
    price: 120,
    image: "/masala-dosa-south-indian.png",
    category: "Main Course",
    isVeg: true,
    isAvailable: true,
    rating: 4.6,
  },
  {
    id: "food5",
    restaurantId: "rest2",
    name: "Sambar Vada",
    description: "Fried lentil donuts served in tangy sambar",
    price: 90,
    image: "/sambar-vada-south-indian.jpg",
    category: "Snacks",
    isVeg: true,
    isAvailable: true,
    rating: 4.2,
  },
  {
    id: "food6",
    restaurantId: "rest2",
    name: "Filter Coffee",
    description: "Traditional South Indian filter coffee",
    price: 40,
    image: "/south-indian-filter-coffee.jpg",
    category: "Beverages",
    isVeg: true,
    isAvailable: true,
    rating: 4.7,
  },
  // Mumbai Street Food items
  {
    id: "food7",
    restaurantId: "rest3",
    name: "Vada Pav",
    description: "Mumbai's famous potato fritter burger",
    price: 25,
    image: "/vada-pav-mumbai-street-food.jpg",
    category: "Street Food",
    isVeg: true,
    isAvailable: true,
    rating: 4.3,
  },
  {
    id: "food8",
    restaurantId: "rest3",
    name: "Pav Bhaji",
    description: "Spiced vegetable curry served with buttered bread",
    price: 80,
    image: "/pav-bhaji-mumbai-street-food.jpg",
    category: "Street Food",
    isVeg: true,
    isAvailable: true,
    rating: 4.4,
  },
  {
    id: "food9",
    restaurantId: "rest3",
    name: "Bhel Puri",
    description: "Crunchy mix of puffed rice, sev, and chutneys",
    price: 50,
    image: "/bhel-puri-mumbai-chaat.jpg",
    category: "Chaat",
    isVeg: true,
    isAvailable: true,
    rating: 4.1,
  },
]

export const mockOrders: Order[] = [
  {
    id: "order1",
    userId: "1",
    restaurantId: "rest1",
    items: [
      {
        id: "cart1",
        foodItem: mockFoodItems[0], // Butter Chicken
        quantity: 1,
        specialInstructions: "Less spicy",
      },
      {
        id: "cart2",
        foodItem: mockFoodItems[2], // Garlic Naan
        quantity: 2,
      },
    ],
    status: "delivered",
    itemsTotal: 480, // 320 + 80*2
    gstAmount: 86.4, // 18% GST
    platformFee: 5,
    deliveryFee: 25,
    totalAmount: 596.4,
    deliveryAddress: mockUsers[0].addresses[0],
    paymentMethod: "razorpay",
    paymentStatus: "completed",
    createdAt: new Date("2024-03-01"),
    estimatedDeliveryTime: new Date("2024-03-01T19:30:00"),
  },
  {
    id: "order2",
    userId: "2",
    restaurantId: "rest2",
    items: [
      {
        id: "cart3",
        foodItem: mockFoodItems[3], // Masala Dosa
        quantity: 2,
      },
      {
        id: "cart4",
        foodItem: mockFoodItems[5], // Filter Coffee
        quantity: 2,
      },
    ],
    status: "confirmed",
    itemsTotal: 320, // 120*2 + 40*2
    gstAmount: 57.6, // 18% GST
    platformFee: 5,
    deliveryFee: 20,
    totalAmount: 402.6,
    deliveryAddress: mockUsers[1].addresses[0],
    paymentMethod: "razorpay",
    paymentStatus: "completed",
    createdAt: new Date("2024-03-15"),
    estimatedDeliveryTime: new Date("2024-03-15T20:00:00"),
  },
]

// Constants for pricing
export const PRICING_CONFIG = {
  GST_RATE: 0.18, // 18% GST
  PLATFORM_FEE: 5, // ₹5 platform fee
  MIN_ORDER_AMOUNT: 100, // Minimum order amount
}
