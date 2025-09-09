"use client"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { UserRouteGuard } from "@/components/user-route-guard"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { dataService } from "@/lib/data-service"
import type { Order } from "@/lib/types"
import { CheckCircle, Clock, MapPin, Phone, Home, Utensils } from "lucide-react"

export default function OrderConfirmationPage() {
  const router = useRouter()
  const [order, setOrder] = useState<Order | null>(null)
  const [restaurant, setRestaurant] = useState<any>(null)

  useEffect(() => {
    // Get completed order ID from session storage
    const orderId = sessionStorage.getItem("completedOrderId")

    if (!orderId) {
      router.push("/user/home")
      return
    }

    // Find the order
    const orders = dataService.getOrders()
    const foundOrder = orders.find((o) => o.id === orderId)

    if (foundOrder) {
      setOrder(foundOrder)
      const restaurantData = dataService.getRestaurantById(foundOrder.restaurantId)
      setRestaurant(restaurantData)
    }

    // Clear the order ID from session storage
    sessionStorage.removeItem("completedOrderId")
  }, [router])

  if (!order || !restaurant) {
    return (
      <UserRouteGuard>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Loading order details...</h2>
          </div>
        </div>
      </UserRouteGuard>
    )
  }

  const estimatedTime = order.estimatedDeliveryTime
    ? new Date(order.estimatedDeliveryTime).toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "30-40 mins"

  return (
    <UserRouteGuard>
      <div className="min-h-screen bg-gray-50">
        <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Success Header */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Order Confirmed!</h1>
            <p className="text-gray-600">Your delicious food is being prepared</p>
          </div>

          {/* Order Details */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Order #{order.id}</span>
                <Badge className="bg-green-100 text-green-800">{order.status}</Badge>
              </CardTitle>
              <CardDescription>
                Placed on {order.createdAt.toLocaleDateString("en-IN")} at{" "}
                {order.createdAt.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Restaurant Info */}
              <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                <Utensils className="h-5 w-5 text-orange-600" />
                <div>
                  <div className="font-medium text-gray-900">{restaurant.name}</div>
                  <div className="text-sm text-gray-600">{restaurant.address}</div>
                </div>
              </div>

              {/* Estimated Delivery */}
              <div className="flex items-center space-x-3 p-3 bg-blue-50 rounded-lg">
                <Clock className="h-5 w-5 text-blue-600" />
                <div>
                  <div className="font-medium text-gray-900">Estimated Delivery</div>
                  <div className="text-sm text-gray-600">By {estimatedTime}</div>
                </div>
              </div>

              {/* Delivery Address */}
              <div className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                <MapPin className="h-5 w-5 text-gray-600 mt-0.5" />
                <div>
                  <div className="font-medium text-gray-900">Delivery Address</div>
                  <div className="text-sm text-gray-600">
                    {order.deliveryAddress.street}
                    <br />
                    {order.deliveryAddress.city}, {order.deliveryAddress.state} - {order.deliveryAddress.pincode}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Order Items */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Items Ordered ({order.items.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {order.items.map((item) => (
                  <div key={item.id} className="flex justify-between items-center">
                    <div>
                      <div className="font-medium text-gray-900">{item.foodItem.name}</div>
                      <div className="text-sm text-gray-600">Qty: {item.quantity}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium text-gray-900">
                        ₹{(item.foodItem.price * item.quantity).toFixed(2)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Payment Summary */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Payment Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between text-sm">
                <span>Items Total</span>
                <span>₹{order.itemsTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Delivery Fee</span>
                <span>₹{order.deliveryFee.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>GST (18%)</span>
                <span>₹{order.gstAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Platform Fee</span>
                <span>₹{order.platformFee.toFixed(2)}</span>
              </div>

              <Separator />

              <div className="flex justify-between font-semibold text-lg">
                <span>Total Paid</span>
                <span>₹{order.totalAmount.toFixed(2)}</span>
              </div>

              <div className="text-sm text-gray-600">
                Paid via {order.paymentMethod} • {order.paymentStatus}
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="space-y-3">
            <Button
              onClick={() => router.push("/user/home")}
              className="w-full bg-orange-600 hover:bg-orange-700 text-white"
            >
              <Home className="h-4 w-4 mr-2" />
              Continue Shopping
            </Button>

            <Button onClick={() => alert("Order tracking feature coming soon!")} variant="outline" className="w-full">
              Track Order
            </Button>
          </div>

          {/* Support Info */}
          <div className="mt-6 text-center text-sm text-gray-600">
            <p>Need help with your order?</p>
            <Button variant="link" className="p-0 h-auto text-orange-600">
              <Phone className="h-4 w-4 mr-1" />
              Contact Support
            </Button>
          </div>
        </main>
      </div>
    </UserRouteGuard>
  )
}
