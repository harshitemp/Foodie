"use client"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { UserRouteGuard } from "@/components/user-route-guard"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { dataService } from "@/lib/data-service"
import { getUserSession } from "@/lib/user-auth"
import type { CartItem, User } from "@/lib/types"
import { ArrowLeft, Plus, Minus, Trash2, MapPin, ShoppingBag, CreditCard, Leaf, Drumstick } from "lucide-react"
import Image from "next/image"

export default function CartPage() {
  const router = useRouter()
  const [cart, setCart] = useState<CartItem[]>([])
  const [restaurantId, setRestaurantId] = useState<string>("")
  const [restaurant, setRestaurant] = useState<any>(null)
  const [user, setUser] = useState<User | null>(null)
  const [selectedAddress, setSelectedAddress] = useState<string>("")
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    const userSession = getUserSession()

    const storedCart = sessionStorage.getItem("cart")
    const storedRestaurantId = sessionStorage.getItem("restaurantId")

    if (storedCart && storedRestaurantId) {
      const cartData = JSON.parse(storedCart) as CartItem[]
      setCart(cartData)
      setRestaurantId(storedRestaurantId)

      const restaurantData = dataService.getRestaurantById(storedRestaurantId)
      setRestaurant(restaurantData)
    }

    if (userSession) {
      const userData = dataService.getUserById(userSession.userId)
      setUser(userData || null)

      if (userData?.addresses.length) {
        const defaultAddress = userData.addresses.find((addr) => addr.isDefault) || userData.addresses[0]
        setSelectedAddress(defaultAddress.id)
      }
    }
  }, [])

  const updateQuantity = (itemId: string, newQuantity: number) => {
    let updatedCart: CartItem[]
    if (newQuantity === 0) {
      updatedCart = cart.filter((item) => item.id !== itemId)
    } else {
      updatedCart = cart.map((item) => (item.id === itemId ? { ...item, quantity: newQuantity } : item))
    }

    setCart(updatedCart)
    sessionStorage.setItem("cart", JSON.stringify(updatedCart))
  }

  const removeItem = (itemId: string) => {
    const updatedCart = cart.filter((item) => item.id !== itemId)
    setCart(updatedCart)
    sessionStorage.setItem("cart", JSON.stringify(updatedCart))
  }

  const getItemsTotal = () => {
    return cart.reduce((total, item) => total + item.foodItem.price * item.quantity, 0)
  }

  const getDeliveryFee = () => {
    return restaurant?.deliveryFee || 0
  }

  const getGSTAmount = () => {
    return Math.round(getItemsTotal() * 0.18 * 100) / 100 // 18% GST
  }

  const getPlatformFee = () => {
    return 5 // ₹5 platform fee
  }

  const getTotalAmount = () => {
    return getItemsTotal() + getGSTAmount() + getPlatformFee() + getDeliveryFee()
  }

  const handleProceedToPayment = () => {
    if (!selectedAddress) {
      alert("Please select a delivery address")
      return
    }

    if (cart.length === 0) {
      alert("Your cart is empty")
      return
    }

    const orderData = {
      cart,
      restaurantId,
      selectedAddress,
      pricing: {
        itemsTotal: getItemsTotal(),
        gstAmount: getGSTAmount(),
        platformFee: getPlatformFee(),
        deliveryFee: getDeliveryFee(),
        totalAmount: getTotalAmount(),
      },
    }

    sessionStorage.setItem("orderData", JSON.stringify(orderData))
    router.push("/user/payment")
  }

  const handleAddAddress = () => {
    router.push("/user/address/add")
  }

  if (cart.length === 0) {
    return (
      <UserRouteGuard>
        <div className="min-h-screen bg-gray-50">
          <header className="bg-white shadow-sm border-b">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
              <Button onClick={() => router.push("/user/home")} variant="ghost" className="flex items-center space-x-2">
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Home</span>
              </Button>
            </div>
          </header>

          <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="text-center">
              <ShoppingBag className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Your cart is empty</h2>
              <p className="text-gray-600 mb-6">Add some delicious items to get started!</p>
              <Button
                onClick={() => router.push("/user/home")}
                className="bg-orange-600 hover:bg-orange-700 text-white"
              >
                Browse Restaurants
              </Button>
            </div>
          </main>
        </div>
      </UserRouteGuard>
    )
  }

  return (
    <UserRouteGuard>
      <div className="min-h-screen bg-gray-50">
        <header className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center justify-between">
              <Button
                onClick={() => router.push(`/user/restaurant/${restaurantId}`)}
                variant="ghost"
                className="flex items-center space-x-2"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Menu</span>
              </Button>
              <h1 className="text-xl font-semibold text-gray-900">Your Cart</h1>
              <div></div>
            </div>
          </div>
        </header>

        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              {restaurant && (
                <Card>
                  <CardHeader className="pb-4">
                    <CardTitle className="flex items-center space-x-2">
                      <span>Ordering from</span>
                      <Badge variant="secondary">{restaurant.name}</Badge>
                    </CardTitle>
                  </CardHeader>
                </Card>
              )}

              <Card>
                <CardHeader>
                  <CardTitle>Items ({cart.length})</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {cart.map((item) => (
                    <div key={item.id} className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
                      <div className="relative w-16 h-16 rounded-lg overflow-hidden">
                        <Image
                          src={item.foodItem.image || "/placeholder.svg"}
                          alt={item.foodItem.name}
                          fill
                          className="object-cover"
                        />
                      </div>

                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          {item.foodItem.isVeg ? (
                            <Leaf className="h-4 w-4 text-green-600" />
                          ) : (
                            <Drumstick className="h-4 w-4 text-red-600" />
                          )}
                          <h3 className="font-medium text-gray-900">{item.foodItem.name}</h3>
                        </div>
                        <p className="text-sm text-gray-600 mb-2">{item.foodItem.description}</p>
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-gray-900">₹{item.foodItem.price}</span>

                          <div className="flex items-center space-x-2">
                            <Button
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              size="sm"
                              variant="outline"
                              className="w-8 h-8 p-0"
                            >
                              <Minus className="h-4 w-4" />
                            </Button>
                            <span className="font-medium text-gray-900 min-w-[2rem] text-center">{item.quantity}</span>
                            <Button
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              size="sm"
                              className="w-8 h-8 p-0 bg-orange-600 hover:bg-orange-700 text-white"
                            >
                              <Plus className="h-4 w-4" />
                            </Button>
                            <Button
                              onClick={() => removeItem(item.id)}
                              size="sm"
                              variant="outline"
                              className="w-8 h-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>

                      <div className="text-right">
                        <p className="font-semibold text-gray-900">
                          ₹{(item.foodItem.price * item.quantity).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <MapPin className="h-5 w-5" />
                    <span>Delivery Address</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {user?.addresses.length ? (
                    <div className="space-y-4">
                      <Select value={selectedAddress} onValueChange={setSelectedAddress}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select delivery address" />
                        </SelectTrigger>
                        <SelectContent>
                          {user.addresses.map((address) => (
                            <SelectItem key={address.id} value={address.id}>
                              <div className="text-left">
                                <div className="font-medium flex items-center space-x-2">
                                  <span>{address.type.toUpperCase()}</span>
                                  {address.isDefault && (
                                    <Badge variant="secondary" className="text-xs">
                                      Default
                                    </Badge>
                                  )}
                                </div>
                                <div className="text-sm text-gray-600">
                                  {address.street}, {address.city}, {address.state} - {address.pincode}
                                </div>
                                {address.phone && <div className="text-xs text-gray-500">Contact: {address.phone}</div>}
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>

                      {selectedAddress && (
                        <div className="p-4 bg-gray-50 rounded-lg">
                          {(() => {
                            const address = user.addresses.find((addr) => addr.id === selectedAddress)
                            return address ? (
                              <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                  <h4 className="font-medium text-gray-900">{address.type.toUpperCase()}</h4>
                                  {address.isDefault && (
                                    <Badge variant="secondary" className="text-xs">
                                      Default
                                    </Badge>
                                  )}
                                </div>
                                <p className="text-sm text-gray-700">
                                  {address.street}
                                  <br />
                                  {address.city}, {address.state} - {address.pincode}
                                </p>
                                {address.phone && (
                                  <p className="text-sm text-gray-600">
                                    <strong>Contact:</strong> {address.phone}
                                  </p>
                                )}
                                {address.landmark && (
                                  <p className="text-sm text-gray-600">
                                    <strong>Landmark:</strong> {address.landmark}
                                  </p>
                                )}
                              </div>
                            ) : null
                          })()}
                        </div>
                      )}

                      <Button onClick={handleAddAddress} variant="outline" size="sm" className="w-full bg-transparent">
                        Add New Address
                      </Button>
                    </div>
                  ) : (
                    <div className="text-center py-4">
                      <p className="text-gray-600 mb-4">No delivery address found</p>
                      <Button onClick={handleAddAddress} className="bg-orange-600 hover:bg-orange-700 text-white">
                        Add Delivery Address
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            <div className="lg:col-span-1">
              <Card className="sticky top-8">
                <CardHeader>
                  <CardTitle>Order Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Items Total</span>
                      <span>₹{getItemsTotal().toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Delivery Fee</span>
                      <span>₹{getDeliveryFee().toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>GST (18%)</span>
                      <span>₹{getGSTAmount().toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Platform Fee</span>
                      <span>₹{getPlatformFee().toFixed(2)}</span>
                    </div>
                  </div>

                  <Separator />

                  <div className="flex justify-between font-semibold text-lg">
                    <span>Total Amount</span>
                    <span>₹{getTotalAmount().toFixed(2)}</span>
                  </div>

                  <Button
                    onClick={handleProceedToPayment}
                    className="w-full bg-orange-600 hover:bg-orange-700 text-white flex items-center justify-center space-x-2"
                    disabled={!selectedAddress || isLoading}
                  >
                    <CreditCard className="h-4 w-4" />
                    <span>Proceed to Payment</span>
                  </Button>

                  <div className="text-xs text-gray-500 space-y-1">
                    <p>• GST is calculated at 18% on food items</p>
                    <p>• Platform fee helps us maintain the service</p>
                    <p>• Delivery fee varies by restaurant</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </main>
      </div>
    </UserRouteGuard>
  )
}
