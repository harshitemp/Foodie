import type { User, Restaurant, FoodItem, Order, Admin, OTPVerification, Analytics, CartItem, Address } from "./types"
import { mockUsers, mockRestaurants, mockFoodItems, mockOrders, mockAdmins, PRICING_CONFIG } from "./mock-data"

class DataService {
  private users: User[] = [...mockUsers]
  private restaurants: Restaurant[] = [...mockRestaurants]
  private foodItems: FoodItem[] = [...mockFoodItems]
  private orders: Order[] = [...mockOrders]
  private admins: Admin[] = [...mockAdmins]
  private otpStore: OTPVerification[] = []

  // Admin Authentication
  authenticateAdmin(userId: string, password: string): boolean {
    const admin = this.admins.find((a) => a.userId === userId && a.password === password)
    return !!admin
  }

  // User Management
  getUsers(): User[] {
    return this.users
  }

  getUserById(id: string): User | undefined {
    return this.users.find((u) => u.id === id)
  }

  getUserByContact(contact: string): User | undefined {
    return this.users.find((u) => u.email === contact || u.phone === contact)
  }

  toggleUserStatus(userId: string): boolean {
    const user = this.users.find((u) => u.id === userId)
    if (user) {
      user.isActive = !user.isActive
      return true
    }
    return false
  }

  createUser(userData: Omit<User, "id" | "createdAt" | "addresses">): User {
    const newUser: User = {
      ...userData,
      id: `user_${Date.now()}`,
      createdAt: new Date(),
      addresses: [],
    }
    this.users.push(newUser)
    return newUser
  }

  updateUser(userId: string, updates: Partial<User>): User | null {
    const userIndex = this.users.findIndex((u) => u.id === userId)
    if (userIndex !== -1) {
      this.users[userIndex] = { ...this.users[userIndex], ...updates }
      return this.users[userIndex]
    }
    return null
  }

  // Address Management
  addAddress(userId: string, address: Omit<Address, "id" | "userId">): Address | null {
    const user = this.users.find((u) => u.id === userId)
    if (user) {
      const newAddress: Address = {
        ...address,
        id: `addr_${Date.now()}`,
        userId,
      }
      user.addresses.push(newAddress)
      return newAddress
    }
    return null
  }

  // OTP Management
  generateOTP(contact: string): string {
    const otp = Math.floor(100000 + Math.random() * 900000).toString()
    const otpRecord: OTPVerification = {
      id: `otp_${Date.now()}`,
      contact,
      otp,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000), // 10 minutes
      isVerified: false,
    }

    // Remove existing OTP for this contact
    this.otpStore = this.otpStore.filter((o) => o.contact !== contact)
    this.otpStore.push(otpRecord)

    return otp
  }

  verifyOTP(contact: string, otp: string): boolean {
    const otpRecord = this.otpStore.find(
      (o) => o.contact === contact && o.otp === otp && o.expiresAt > new Date() && !o.isVerified,
    )

    if (otpRecord) {
      otpRecord.isVerified = true
      return true
    }
    return false
  }

  // Restaurant Management
  getRestaurants(): Restaurant[] {
    return this.restaurants.filter((r) => r.isActive)
  }

  getRestaurantById(id: string): Restaurant | undefined {
    return this.restaurants.find((r) => r.id === id)
  }

  searchRestaurants(query: string): Restaurant[] {
    const lowercaseQuery = query.toLowerCase()
    return this.restaurants.filter(
      (r) =>
        r.isActive &&
        (r.name.toLowerCase().includes(lowercaseQuery) ||
          r.cuisine.some((c) => c.toLowerCase().includes(lowercaseQuery))),
    )
  }

  addRestaurant(restaurantData: Omit<Restaurant, "id">): boolean {
    try {
      const newRestaurant: Restaurant = {
        ...restaurantData,
        id: `restaurant_${Date.now()}`,
      }
      this.restaurants.push(newRestaurant)
      return true
    } catch (error) {
      return false
    }
  }

  updateRestaurant(restaurantId: string, updates: Partial<Restaurant>): boolean {
    const restaurantIndex = this.restaurants.findIndex((r) => r.id === restaurantId)
    if (restaurantIndex !== -1) {
      this.restaurants[restaurantIndex] = { ...this.restaurants[restaurantIndex], ...updates }
      return true
    }
    return false
  }

  addMenuItem(restaurantId: string, menuItem: Omit<FoodItem, "restaurantId">): boolean {
    try {
      const restaurant = this.restaurants.find((r) => r.id === restaurantId)
      if (restaurant) {
        const newMenuItem: FoodItem = {
          ...menuItem,
          restaurantId,
        }

        // Add to restaurant's menu
        if (!restaurant.menu) {
          restaurant.menu = []
        }
        restaurant.menu.push(newMenuItem)

        // Also add to global food items
        this.foodItems.push(newMenuItem)
        return true
      }
      return false
    } catch (error) {
      return false
    }
  }

  updateMenuItem(restaurantId: string, menuItem: FoodItem): boolean {
    try {
      const restaurant = this.restaurants.find((r) => r.id === restaurantId)
      if (restaurant && restaurant.menu) {
        const itemIndex = restaurant.menu.findIndex((item) => item.id === menuItem.id)
        if (itemIndex !== -1) {
          restaurant.menu[itemIndex] = menuItem

          // Also update in global food items
          const globalItemIndex = this.foodItems.findIndex((item) => item.id === menuItem.id)
          if (globalItemIndex !== -1) {
            this.foodItems[globalItemIndex] = menuItem
          }
          return true
        }
      }
      return false
    } catch (error) {
      return false
    }
  }

  deleteMenuItem(restaurantId: string, menuItemId: string): boolean {
    try {
      const restaurant = this.restaurants.find((r) => r.id === restaurantId)
      if (restaurant && restaurant.menu) {
        restaurant.menu = restaurant.menu.filter((item) => item.id !== menuItemId)

        // Also remove from global food items
        this.foodItems = this.foodItems.filter((item) => item.id !== menuItemId)
        return true
      }
      return false
    } catch (error) {
      return false
    }
  }

  // Food Items Management
  getFoodItemsByRestaurant(restaurantId: string): FoodItem[] {
    return this.foodItems.filter((f) => f.restaurantId === restaurantId && f.isAvailable)
  }

  getFoodItemById(id: string): FoodItem | undefined {
    return this.foodItems.find((f) => f.id === id)
  }

  // Order Management
  getOrders(): Order[] {
    return this.orders
  }

  getOrdersByUser(userId: string): Order[] {
    return this.orders.filter((o) => o.userId === userId)
  }

  createOrder(orderData: Omit<Order, "id" | "createdAt">): Order {
    const newOrder: Order = {
      ...orderData,
      id: `order_${Date.now()}`,
      createdAt: new Date(),
    }
    this.orders.push(newOrder)
    return newOrder
  }

  updateOrderStatus(orderId: string, status: Order["status"]): boolean {
    const order = this.orders.find((o) => o.id === orderId)
    if (order) {
      order.status = status
      return true
    }
    return false
  }

  // Analytics
  getAnalytics(): Analytics {
    const completedOrders = this.orders.filter((o) => o.status === "delivered")

    return {
      totalIncome: completedOrders.reduce((sum, order) => sum + order.totalAmount, 0),
      totalGST: completedOrders.reduce((sum, order) => sum + order.gstAmount, 0),
      totalPlatformFees: completedOrders.reduce((sum, order) => sum + order.platformFee, 0),
      totalItems: completedOrders.reduce((sum, order) => sum + order.items.length, 0),
      totalOrders: completedOrders.length,
      period: "All Time",
    }
  }

  // Pricing Calculations
  calculateOrderTotal(
    items: CartItem[],
    deliveryFee = 0,
  ): {
    itemsTotal: number
    gstAmount: number
    platformFee: number
    totalAmount: number
  } {
    const itemsTotal = items.reduce((sum, item) => sum + item.foodItem.price * item.quantity, 0)
    const gstAmount = itemsTotal * PRICING_CONFIG.GST_RATE
    const platformFee = PRICING_CONFIG.PLATFORM_FEE
    const totalAmount = itemsTotal + gstAmount + platformFee + deliveryFee

    return {
      itemsTotal,
      gstAmount,
      platformFee,
      totalAmount,
    }
  }

  // Export data for Excel
  getOrdersForExport(): any[] {
    return this.orders.map((order) => ({
      "Order ID": order.id,
      "User ID": order.userId,
      Restaurant: this.getRestaurantById(order.restaurantId)?.name || "Unknown",
      "Items Total": `₹${order.itemsTotal}`,
      "GST Amount": `₹${order.gstAmount}`,
      "Platform Fee": `₹${order.platformFee}`,
      "Delivery Fee": `₹${order.deliveryFee}`,
      "Total Amount": `₹${order.totalAmount}`,
      Status: order.status,
      "Payment Status": order.paymentStatus,
      "Order Date": order.createdAt.toLocaleDateString("en-IN"),
      "Delivery Address": `${order.deliveryAddress.street}, ${order.deliveryAddress.city}`,
    }))
  }

  getUsersForExport(): any[] {
    return this.users.map((user) => ({
      "User ID": user.id,
      Name: user.nickname,
      Email: user.email,
      Phone: user.phone,
      Status: user.isActive ? "Active" : "Banned",
      "Join Date": user.createdAt.toLocaleDateString("en-IN"),
      "Total Orders": this.getOrdersByUser(user.id).length,
    }))
  }
}

export const dataService = new DataService()
