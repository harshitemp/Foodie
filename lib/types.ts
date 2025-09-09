export interface User {
  id: string
  email: string
  phone: string
  nickname: string
  isActive: boolean
  createdAt: Date
  addresses: Address[]
}

export interface Address {
  id: string
  userId: string
  type: "home" | "work" | "other"
  street: string
  city: string
  state: string
  pincode: string
  landmark?: string
  isDefault: boolean
}

export interface Admin {
  id: string
  userId: string
  password: string
}

export interface Restaurant {
  id: string
  name: string
  image: string
  cuisine: string[]
  rating: number
  deliveryTime: string
  deliveryFee: number
  isActive: boolean
  address: string
}

export interface FoodItem {
  id: string
  restaurantId: string
  name: string
  description: string
  price: number
  image: string
  category: string
  isVeg: boolean
  isAvailable: boolean
  rating: number
}

export interface CartItem {
  id: string
  foodItem: FoodItem
  quantity: number
  specialInstructions?: string
}

export interface Order {
  id: string
  userId: string
  restaurantId: string
  items: CartItem[]
  status: "pending" | "confirmed" | "preparing" | "out_for_delivery" | "delivered" | "cancelled"
  totalAmount: number
  itemsTotal: number
  gstAmount: number
  platformFee: number
  deliveryFee: number
  deliveryAddress: Address
  paymentMethod: string
  paymentStatus: "pending" | "completed" | "failed"
  createdAt: Date
  estimatedDeliveryTime?: Date
}

export interface OTPVerification {
  id: string
  contact: string // email or phone
  otp: string
  expiresAt: Date
  isVerified: boolean
}

export interface Analytics {
  totalIncome: number
  totalGST: number
  totalPlatformFees: number
  totalItems: number
  totalOrders: number
  period: string
}
