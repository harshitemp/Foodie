"use client"
import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { UserRouteGuard } from "@/components/user-route-guard"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { dataService } from "@/lib/data-service"
import type { Restaurant, FoodItem, CartItem } from "@/lib/types"
import { ArrowLeft, Star, Clock, MapPin, Plus, Minus, ShoppingCart, Leaf, Drumstick } from "lucide-react"
import Image from "next/image"

export default function RestaurantPage() {
  const params = useParams()
  const router = useRouter()
  const restaurantId = params.id as string

  const [restaurant, setRestaurant] = useState<Restaurant | null>(null)
  const [foodItems, setFoodItems] = useState<FoodItem[]>([])
  const [filteredItems, setFilteredItems] = useState<FoodItem[]>([])
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [cart, setCart] = useState<CartItem[]>([])
  const [sortBy, setSortBy] = useState("category")

  useEffect(() => {
    if (restaurantId) {
      const restaurantData = dataService.getRestaurantById(restaurantId)
      const items = dataService.getFoodItemsByRestaurant(restaurantId)

      setRestaurant(restaurantData || null)
      setFoodItems(items)
      setFilteredItems(items)
    }
  }, [restaurantId])

  useEffect(() => {
    // Filter and sort food items
    let filtered = foodItems

    // Filter by category
    if (selectedCategory !== "all") {
      filtered = filtered.filter((item) => item.category.toLowerCase() === selectedCategory.toLowerCase())
    }

    // Sort items
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "price_low":
          return a.price - b.price
        case "price_high":
          return b.price - a.price
        case "rating":
          return b.rating - a.rating
        case "name":
          return a.name.localeCompare(b.name)
        case "category":
        default:
          return a.category.localeCompare(b.category) || a.name.localeCompare(b.name)
      }
    })

    setFilteredItems(filtered)
  }, [foodItems, selectedCategory, sortBy])

  const getCategories = () => {
    const categories = new Set<string>()
    foodItems.forEach((item) => categories.add(item.category))
    return Array.from(categories).sort()
  }

  const getCartItemQuantity = (foodItemId: string) => {
    const cartItem = cart.find((item) => item.foodItem.id === foodItemId)
    return cartItem ? cartItem.quantity : 0
  }

  const addToCart = (foodItem: FoodItem) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find((item) => item.foodItem.id === foodItem.id)

      if (existingItem) {
        return prevCart.map((item) =>
          item.foodItem.id === foodItem.id ? { ...item, quantity: item.quantity + 1 } : item,
        )
      } else {
        return [
          ...prevCart,
          {
            id: `cart_${Date.now()}_${foodItem.id}`,
            foodItem,
            quantity: 1,
          },
        ]
      }
    })
  }

  const removeFromCart = (foodItemId: string) => {
    setCart((prevCart) => {
      return prevCart
        .map((item) => (item.foodItem.id === foodItemId ? { ...item, quantity: item.quantity - 1 } : item))
        .filter((item) => item.quantity > 0)
    })
  }

  const getTotalItems = () => {
    return cart.reduce((total, item) => total + item.quantity, 0)
  }

  const getTotalAmount = () => {
    return cart.reduce((total, item) => total + item.foodItem.price * item.quantity, 0)
  }

  const handleViewCart = () => {
    // Store cart in session storage and navigate to cart
    sessionStorage.setItem("cart", JSON.stringify(cart))
    sessionStorage.setItem("restaurantId", restaurantId)
    router.push("/user/cart")
  }

  if (!restaurant) {
    return (
      <UserRouteGuard>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Restaurant not found</h2>
            <Button onClick={() => router.push("/user/home")} variant="outline">
              Back to Home
            </Button>
          </div>
        </div>
      </UserRouteGuard>
    )
  }

  return (
    <UserRouteGuard>
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-white shadow-sm border-b sticky top-0 z-40">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center justify-between">
              <Button onClick={() => router.push("/user/home")} variant="ghost" className="flex items-center space-x-2">
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Restaurants</span>
              </Button>

              {cart.length > 0 && (
                <Button
                  onClick={handleViewCart}
                  className="bg-orange-600 hover:bg-orange-700 text-white flex items-center space-x-2"
                >
                  <ShoppingCart className="h-4 w-4" />
                  <span>View Cart ({getTotalItems()})</span>
                  <span>₹{getTotalAmount()}</span>
                </Button>
              )}
            </div>
          </div>
        </header>

        {/* Restaurant Info */}
        <div className="bg-white border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex flex-col md:flex-row gap-6">
              <div className="relative w-full md:w-80 h-48 rounded-lg overflow-hidden">
                <Image
                  src={restaurant.image || "/placeholder.svg"}
                  alt={restaurant.name}
                  fill
                  className="object-cover"
                />
              </div>

              <div className="flex-1">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">{restaurant.name}</h1>
                    <p className="text-gray-600 mb-3">{restaurant.cuisine.join(", ")}</p>
                  </div>
                  <Badge className="bg-green-100 text-green-800">
                    <Star className="h-3 w-3 mr-1 fill-green-600 text-green-600" />
                    {restaurant.rating}
                  </Badge>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                  <div className="flex items-center space-x-2 text-gray-600">
                    <Clock className="h-4 w-4" />
                    <span>{restaurant.deliveryTime}</span>
                  </div>
                  <div className="flex items-center space-x-2 text-gray-600">
                    <span>₹{restaurant.deliveryFee} delivery fee</span>
                  </div>
                  <div className="flex items-center space-x-2 text-gray-600">
                    <MapPin className="h-4 w-4" />
                    <span className="truncate">{restaurant.address}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Menu */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Filters */}
          <div className="mb-8 flex flex-wrap items-center gap-4">
            <div className="flex items-center space-x-2">
              <span className="text-sm font-medium text-gray-700">Category:</span>
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Items</SelectItem>
                  {getCategories().map((category) => (
                    <SelectItem key={category} value={category.toLowerCase()}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center space-x-2">
              <span className="text-sm font-medium text-gray-700">Sort by:</span>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="category">Category</SelectItem>
                  <SelectItem value="price_low">Price: Low to High</SelectItem>
                  <SelectItem value="price_high">Price: High to Low</SelectItem>
                  <SelectItem value="rating">Rating</SelectItem>
                  <SelectItem value="name">Name</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="text-sm text-gray-600">
              {filteredItems.length} item{filteredItems.length !== 1 ? "s" : ""} available
            </div>
          </div>

          {/* Food Items Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredItems.map((item) => {
              const quantity = getCartItemQuantity(item.id)

              return (
                <Card key={item.id} className="hover:shadow-md transition-shadow">
                  <div className="flex">
                    <div className="flex-1 p-6">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          {item.isVeg ? (
                            <Leaf className="h-4 w-4 text-green-600" />
                          ) : (
                            <Drumstick className="h-4 w-4 text-red-600" />
                          )}
                          <Badge variant="secondary" className="text-xs">
                            {item.category}
                          </Badge>
                        </div>
                        <Badge className="bg-yellow-100 text-yellow-800">
                          <Star className="h-3 w-3 mr-1 fill-yellow-600 text-yellow-600" />
                          {item.rating}
                        </Badge>
                      </div>

                      <h3 className="text-lg font-semibold text-gray-900 mb-2">{item.name}</h3>
                      <p className="text-sm text-gray-600 mb-3 line-clamp-2">{item.description}</p>

                      <div className="flex items-center justify-between">
                        <span className="text-xl font-bold text-gray-900">₹{item.price}</span>

                        {quantity === 0 ? (
                          <Button
                            onClick={() => addToCart(item)}
                            size="sm"
                            className="bg-orange-600 hover:bg-orange-700 text-white"
                          >
                            <Plus className="h-4 w-4 mr-1" />
                            Add
                          </Button>
                        ) : (
                          <div className="flex items-center space-x-2">
                            <Button
                              onClick={() => removeFromCart(item.id)}
                              size="sm"
                              variant="outline"
                              className="w-8 h-8 p-0"
                            >
                              <Minus className="h-4 w-4" />
                            </Button>
                            <span className="font-medium text-gray-900 min-w-[2rem] text-center">{quantity}</span>
                            <Button
                              onClick={() => addToCart(item)}
                              size="sm"
                              className="w-8 h-8 p-0 bg-orange-600 hover:bg-orange-700 text-white"
                            >
                              <Plus className="h-4 w-4" />
                            </Button>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="relative w-32 h-32 m-4 rounded-lg overflow-hidden">
                      <Image src={item.image || "/placeholder.svg"} alt={item.name} fill className="object-cover" />
                    </div>
                  </div>
                </Card>
              )
            })}
          </div>

          {/* No Items */}
          {filteredItems.length === 0 && (
            <div className="text-center py-12">
              <h3 className="text-lg font-medium text-gray-900 mb-2">No items found</h3>
              <p className="text-gray-600 mb-4">Try adjusting your filters to see more items.</p>
              <Button
                onClick={() => {
                  setSelectedCategory("all")
                }}
                variant="outline"
              >
                Show All Items
              </Button>
            </div>
          )}
        </main>

        {/* Floating Cart Button */}
        {cart.length > 0 && (
          <div className="fixed bottom-6 right-6 z-50">
            <Button
              onClick={handleViewCart}
              className="bg-orange-600 hover:bg-orange-700 text-white shadow-lg rounded-full px-6 py-3 flex items-center space-x-2"
            >
              <ShoppingCart className="h-5 w-5" />
              <span>{getTotalItems()} items</span>
              <span>₹{getTotalAmount()}</span>
            </Button>
          </div>
        )}
      </div>
    </UserRouteGuard>
  )
}
