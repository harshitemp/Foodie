"use client"
import { useState, useEffect } from "react"
import { UserRouteGuard } from "@/components/user-route-guard"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { clearUserSession, getUserSession } from "@/lib/user-auth"
import { dataService } from "@/lib/data-service"
import type { Restaurant, FoodItem, CartItem } from "@/lib/types"
import { useRouter } from "next/navigation"
import {
  LogOut,
  Utensils,
  User,
  Search,
  Mic,
  MicOff,
  Filter,
  Star,
  Clock,
  MapPin,
  Eye,
  ShoppingCart,
  Plus,
  Check,
  X,
} from "lucide-react"
import Image from "next/image"
import type { SpeechRecognition } from "types/web"
import { toast } from "sonner"

export default function UserHomePage() {
  const router = useRouter()
  const [userSession, setUserSession] = useState<any>(null)
  const [restaurants, setRestaurants] = useState<Restaurant[]>([])
  const [filteredRestaurants, setFilteredRestaurants] = useState<Restaurant[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [isListening, setIsListening] = useState(false)
  const [isVoiceOrdering, setIsVoiceOrdering] = useState(false)
  const [selectedCuisine, setSelectedCuisine] = useState("all")
  const [sortBy, setSortBy] = useState("rating")
  const [recognition, setRecognition] = useState<SpeechRecognition | null>(null)
  const [cart, setCart] = useState<CartItem[]>([])
  const [voiceOrderResult, setVoiceOrderResult] = useState<string>("")
  const [pendingOrder, setPendingOrder] = useState<{
    items: { item: FoodItem; restaurant: Restaurant; quantity: number }[]
    totalPrice: number
  } | null>(null)
  const [isAwaitingConfirmation, setIsAwaitingConfirmation] = useState(false)

  useEffect(() => {
    const session = getUserSession()
    setUserSession(session)

    const allRestaurants = dataService.getRestaurants()
    setRestaurants(allRestaurants)
    setFilteredRestaurants(allRestaurants)

    const storedCart = sessionStorage.getItem("cart")
    if (storedCart) {
      setCart(JSON.parse(storedCart))
    }

    if (typeof window !== "undefined" && "webkitSpeechRecognition" in window) {
      const speechRecognition = new (window as any).webkitSpeechRecognition()
      speechRecognition.continuous = false
      speechRecognition.interimResults = false
      speechRecognition.lang = "en-IN"

      speechRecognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript.toLowerCase()
        console.log("[v0] Voice transcript:", transcript)

        if (isAwaitingConfirmation) {
          handleOrderConfirmation(transcript)
        } else if (isVoiceOrdering) {
          handleVoiceOrder(transcript)
        } else {
          setSearchQuery(transcript)
        }
        setIsListening(false)
      }

      speechRecognition.onerror = () => {
        setIsListening(false)
        setIsVoiceOrdering(false)
        setIsAwaitingConfirmation(false)
      }

      speechRecognition.onend = () => {
        setIsListening(false)
        if (!isAwaitingConfirmation) {
          setIsVoiceOrdering(false)
        }
      }

      setRecognition(speechRecognition)
    }
  }, [])

  useEffect(() => {
    let filtered = restaurants

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(
        (restaurant) =>
          restaurant.name.toLowerCase().includes(query) ||
          restaurant.cuisine.some((c) => c.toLowerCase().includes(query)) ||
          restaurant.address.toLowerCase().includes(query),
      )
    }

    if (selectedCuisine !== "all") {
      filtered = filtered.filter((restaurant) =>
        restaurant.cuisine.some((c) => c.toLowerCase().includes(selectedCuisine.toLowerCase())),
      )
    }

    filtered.sort((a, b) => {
      switch (sortBy) {
        case "rating":
          return b.rating - a.rating
        case "delivery_time":
          return Number.parseInt(a.deliveryTime) - Number.parseInt(b.deliveryTime)
        case "delivery_fee":
          return a.deliveryFee - b.deliveryFee
        case "name":
          return a.name.localeCompare(b.name)
        default:
          return 0
      }
    })

    setFilteredRestaurants(filtered)
  }, [restaurants, searchQuery, selectedCuisine, sortBy])

  const handleLogout = () => {
    clearUserSession()
    router.push("/user/login")
  }

  const startVoiceSearch = () => {
    if (recognition && !isListening) {
      setIsListening(true)
      setIsVoiceOrdering(false)
      recognition.start()
    }
  }

  const startVoiceOrdering = () => {
    if (recognition && !isListening) {
      setIsListening(true)
      setIsVoiceOrdering(true)
      setVoiceOrderResult("")
      setPendingOrder(null)
      setIsAwaitingConfirmation(false)
      recognition.start()
    }
  }

  const handleVoiceOrder = (transcript: string) => {
    console.log("[v0] Processing voice order:", transcript)
    const words = transcript.split(" ")
    const foundItems: { item: FoodItem; restaurant: Restaurant; quantity: number }[] = []

    restaurants.forEach((restaurant) => {
      if (restaurant.menu) {
        restaurant.menu.forEach((item) => {
          const itemName = item.name.toLowerCase()
          const itemWords = itemName.split(" ")

          const hasMatch = itemWords.some((itemWord) =>
            words.some((voiceWord) => voiceWord.includes(itemWord) || itemWord.includes(voiceWord)),
          )

          if (hasMatch) {
            let quantity = 1
            const quantityMatch = transcript.match(/(\d+)\s*(?:piece|pieces|plate|plates|order|orders)?/i)
            if (quantityMatch) {
              quantity = Number.parseInt(quantityMatch[1])
            }

            foundItems.push({ item, restaurant, quantity })
          }
        })
      }
    })

    if (foundItems.length > 0) {
      const totalPrice = foundItems.reduce((total, { item, quantity }) => {
        return total + item.price * quantity
      }, 0)

      setPendingOrder({ items: foundItems, totalPrice })
      setIsAwaitingConfirmation(true)
      setIsVoiceOrdering(false)

      const itemDetails = foundItems
        .map(
          ({ item, quantity, restaurant }) =>
            `${quantity}x ${item.name} from ${restaurant.name} - ₹${item.price * quantity}`,
        )
        .join(", ")

      setVoiceOrderResult(
        `Found items: ${itemDetails}. Total: ₹${totalPrice}. Say "yes" to confirm your order or "no" to cancel.`,
      )

      setTimeout(() => {
        if (recognition && !isListening) {
          setIsListening(true)
          recognition.start()
        }
      }, 1000)
    } else {
      setVoiceOrderResult(
        "Sorry, I couldn't find any matching food items. Try saying something like 'order butter chicken' or 'order biryani'",
      )
      toast.error("No matching food items found. Try being more specific.")
      setIsVoiceOrdering(false)
    }
  }

  const handleOrderConfirmation = (transcript: string) => {
    console.log("[v0] Processing confirmation:", transcript)
    const isYes = transcript.includes("yes") || transcript.includes("confirm") || transcript.includes("order")
    const isNo = transcript.includes("no") || transcript.includes("cancel") || transcript.includes("don't")

    if (isYes && pendingOrder) {
      pendingOrder.items.forEach(({ item, restaurant, quantity }) => {
        addToCart(item, restaurant, quantity)
      })

      const itemNames = pendingOrder.items.map((f) => f.item.name).join(", ")
      setVoiceOrderResult(`Order confirmed! Added to cart: ${itemNames}`)
      toast.success(`Added ${pendingOrder.items.length} item(s) to cart!`)

      setPendingOrder(null)
      setIsAwaitingConfirmation(false)
    } else if (isNo) {
      setVoiceOrderResult("Order cancelled.")
      toast.info("Order cancelled")
      setPendingOrder(null)
      setIsAwaitingConfirmation(false)
    } else {
      setVoiceOrderResult("Please say 'yes' to confirm your order or 'no' to cancel.")
      setTimeout(() => {
        if (recognition && !isListening) {
          setIsListening(true)
          recognition.start()
        }
      }, 1000)
    }
  }

  const confirmOrder = () => {
    if (pendingOrder) {
      pendingOrder.items.forEach(({ item, restaurant, quantity }) => {
        addToCart(item, restaurant, quantity)
      })

      const itemNames = pendingOrder.items.map((f) => f.item.name).join(", ")
      setVoiceOrderResult(`Order confirmed! Added to cart: ${itemNames}`)
      toast.success(`Added ${pendingOrder.items.length} item(s) to cart!`)

      setPendingOrder(null)
      setIsAwaitingConfirmation(false)
    }
  }

  const cancelOrder = () => {
    setVoiceOrderResult("Order cancelled.")
    toast.info("Order cancelled")
    setPendingOrder(null)
    setIsAwaitingConfirmation(false)
  }

  const addToCart = (foodItem: FoodItem, restaurant: Restaurant, quantity = 1) => {
    const cartItem: CartItem = {
      id: `cart_${Date.now()}_${foodItem.id}`,
      foodItem,
      quantity,
    }

    const updatedCart = [...cart, cartItem]
    setCart(updatedCart)

    sessionStorage.setItem("cart", JSON.stringify(updatedCart))
    sessionStorage.setItem("restaurantId", restaurant.id)
  }

  const stopVoiceSearch = () => {
    if (recognition && isListening) {
      recognition.stop()
      setIsListening(false)
      setIsVoiceOrdering(false)
      setIsAwaitingConfirmation(false)
    }
  }

  const handleViewMenu = (restaurantId: string) => {
    router.push(`/user/restaurant/${restaurantId}`)
  }

  const handleViewCart = () => {
    router.push("/user/cart")
  }

  const getAllCuisines = () => {
    const cuisines = new Set<string>()
    restaurants.forEach((restaurant) => {
      restaurant.cuisine.forEach((c) => cuisines.add(c))
    })
    return Array.from(cuisines).sort()
  }

  const getTotalCartItems = () => {
    return cart.reduce((total, item) => total + item.quantity, 0)
  }

  return (
    <UserRouteGuard>
      <div className="min-h-screen bg-gray-50">
        <header className="bg-white shadow-sm border-b sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Utensils className="h-8 w-8 text-orange-600" />
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">FoodieExpress</h1>
                  <p className="text-sm text-gray-600">Welcome back, {userSession?.nickname}!</p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                {cart.length > 0 && (
                  <Button
                    onClick={handleViewCart}
                    variant="outline"
                    size="sm"
                    className="flex items-center space-x-2 bg-transparent relative"
                  >
                    <ShoppingCart className="h-4 w-4" />
                    <span>Cart</span>
                    <Badge className="absolute -top-2 -right-2 bg-orange-600 text-white text-xs">
                      {getTotalCartItems()}
                    </Badge>
                  </Button>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  className="flex items-center space-x-2 bg-transparent"
                  onClick={() => router.push("/user/profile")}
                >
                  <User className="h-4 w-4" />
                  <span>Profile</span>
                </Button>
                <Button
                  onClick={handleLogout}
                  variant="outline"
                  size="sm"
                  className="flex items-center space-x-2 bg-transparent"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Logout</span>
                </Button>
              </div>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <div className="bg-gradient-to-r from-orange-600 to-red-600 rounded-lg p-6 text-white">
              <h2 className="text-2xl font-bold mb-2">Craving Something Delicious?</h2>
              <p className="text-orange-100">Discover authentic Indian cuisine from the best local restaurants</p>
            </div>
          </div>

          <div className="mb-8 space-y-4">
            <div className="flex items-center space-x-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Search restaurants, cuisines, or dishes..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-12 h-12"
                />
                <Button
                  onClick={isListening ? stopVoiceSearch : startVoiceSearch}
                  variant="ghost"
                  size="sm"
                  className={`absolute right-2 top-1/2 -translate-y-1/2 ${
                    isListening && !isVoiceOrdering ? "text-red-600 bg-red-50" : "text-gray-400 hover:text-gray-600"
                  }`}
                >
                  {isListening && !isVoiceOrdering ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                </Button>
              </div>

              <Button
                onClick={isListening ? stopVoiceSearch : startVoiceOrdering}
                className={`flex items-center space-x-2 h-12 ${
                  isVoiceOrdering ? "bg-red-600 hover:bg-red-700" : "bg-orange-600 hover:bg-orange-700"
                } text-white`}
              >
                {isListening && isVoiceOrdering ? <MicOff className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                <span>{isVoiceOrdering ? "Stop" : "Voice Order"}</span>
              </Button>

              <Button variant="outline" className="flex items-center space-x-2 h-12 bg-transparent">
                <Filter className="h-4 w-4" />
                <span>Filters</span>
              </Button>
            </div>

            {isListening && (
              <div className="flex items-center justify-center p-4 bg-red-50 rounded-lg border border-red-200">
                <div className="flex items-center space-x-2 text-red-700">
                  <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                  <span className="text-sm font-medium">
                    {isAwaitingConfirmation
                      ? "Listening for confirmation... Say 'yes' to confirm or 'no' to cancel"
                      : isVoiceOrdering
                        ? "Listening for food order... Say something like 'order butter chicken' or 'order biryani'"
                        : "Listening for search... Speak now"}
                  </span>
                </div>
              </div>
            )}

            {voiceOrderResult && (
              <div
                className={`p-4 rounded-lg border ${
                  pendingOrder ? "bg-yellow-50 border-yellow-200" : "bg-green-50 border-green-200"
                }`}
              >
                <p className={`text-sm ${pendingOrder ? "text-yellow-800" : "text-green-800"}`}>{voiceOrderResult}</p>

                {pendingOrder && (
                  <div className="flex items-center space-x-3 mt-3">
                    <Button
                      onClick={confirmOrder}
                      size="sm"
                      className="bg-green-600 hover:bg-green-700 text-white flex items-center space-x-1"
                    >
                      <Check className="h-4 w-4" />
                      <span>Confirm Order</span>
                    </Button>
                    <Button
                      onClick={cancelOrder}
                      size="sm"
                      variant="outline"
                      className="flex items-center space-x-1 bg-transparent"
                    >
                      <X className="h-4 w-4" />
                      <span>Cancel</span>
                    </Button>
                  </div>
                )}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center space-x-2">
                <span className="text-sm font-medium text-gray-700">Cuisine:</span>
                <Select value={selectedCuisine} onValueChange={setSelectedCuisine}>
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Cuisines</SelectItem>
                    {getAllCuisines().map((cuisine) => (
                      <SelectItem key={cuisine} value={cuisine.toLowerCase()}>
                        {cuisine}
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
                    <SelectItem value="rating">Rating</SelectItem>
                    <SelectItem value="delivery_time">Delivery Time</SelectItem>
                    <SelectItem value="delivery_fee">Delivery Fee</SelectItem>
                    <SelectItem value="name">Name</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="text-sm text-gray-600">
                {filteredRestaurants.length} restaurant{filteredRestaurants.length !== 1 ? "s" : ""} found
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredRestaurants.map((restaurant) => (
              <Card key={restaurant.id} className="hover:shadow-lg transition-shadow overflow-hidden">
                <div className="relative h-48">
                  <Image
                    src={restaurant.image || "/placeholder.svg"}
                    alt={restaurant.name}
                    fill
                    className="object-cover"
                  />
                  <div className="absolute top-4 right-4">
                    <Badge className="bg-white text-gray-900 shadow-sm">
                      <Star className="h-3 w-3 mr-1 fill-yellow-400 text-yellow-400" />
                      {restaurant.rating}
                    </Badge>
                  </div>
                </div>

                <CardHeader className="pb-3">
                  <CardTitle className="text-lg font-bold text-gray-900">{restaurant.name}</CardTitle>
                  <CardDescription className="text-sm text-gray-600">{restaurant.cuisine.join(", ")}</CardDescription>
                </CardHeader>

                <CardContent className="pt-0">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-sm text-gray-600">
                      <div className="flex items-center space-x-1">
                        <Clock className="h-4 w-4" />
                        <span>{restaurant.deliveryTime}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <span>₹{restaurant.deliveryFee} delivery</span>
                      </div>
                    </div>

                    <div className="flex items-center space-x-1 text-sm text-gray-600">
                      <MapPin className="h-4 w-4" />
                      <span className="truncate">{restaurant.address}</span>
                    </div>

                    <div className="flex flex-wrap gap-1">
                      {restaurant.cuisine.slice(0, 2).map((cuisine) => (
                        <Badge key={cuisine} variant="secondary" className="text-xs">
                          {cuisine}
                        </Badge>
                      ))}
                      {restaurant.cuisine.length > 2 && (
                        <Badge variant="secondary" className="text-xs">
                          +{restaurant.cuisine.length - 2} more
                        </Badge>
                      )}
                    </div>

                    <Button
                      onClick={() => handleViewMenu(restaurant.id)}
                      className="w-full bg-orange-600 hover:bg-orange-700 text-white flex items-center justify-center space-x-2"
                    >
                      <Eye className="h-4 w-4" />
                      <span>View Menu</span>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {filteredRestaurants.length === 0 && (
            <div className="text-center py-12">
              <Utensils className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No restaurants found</h3>
              <p className="text-gray-600 mb-4">Try adjusting your search or filters to find more restaurants.</p>
              <Button
                onClick={() => {
                  setSearchQuery("")
                  setSelectedCuisine("all")
                }}
                variant="outline"
              >
                Clear Filters
              </Button>
            </div>
          )}
        </main>
      </div>
    </UserRouteGuard>
  )
}
