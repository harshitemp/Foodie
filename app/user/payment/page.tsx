"use client"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { UserRouteGuard } from "@/components/user-route-guard"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { dataService } from "@/lib/data-service"
import { getUserSession } from "@/lib/user-auth"
import type { CartItem, Address, User } from "@/lib/types"
import { ArrowLeft, CreditCard, Shield, CheckCircle, Clock } from "lucide-react"

// Mock Razorpay integration
declare global {
  interface Window {
    Razorpay: any
  }
}

export default function PaymentPage() {
  const router = useRouter()
  const userSession = getUserSession()
  const [orderData, setOrderData] = useState<any>(null)
  const [user, setUser] = useState<User | null>(null)
  const [selectedAddress, setSelectedAddress] = useState<Address | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [paymentStatus, setPaymentStatus] = useState<"idle" | "processing" | "success" | "failed">("idle")

  useEffect(() => {
    // Load order data from session storage
    const storedOrderData = sessionStorage.getItem("orderData")

    if (!storedOrderData) {
      router.push("/user/cart")
      return
    }

    const data = JSON.parse(storedOrderData)
    setOrderData(data)

    // Load user data
    if (userSession) {
      const userData = dataService.getUserById(userSession.userId)
      setUser(userData || null)

      // Find selected address
      const address = userData?.addresses.find((addr) => addr.id === data.selectedAddress)
      setSelectedAddress(address || null)
    }

    // Load Razorpay script (mock for demo)
    const script = document.createElement("script")
    script.src = "https://checkout.razorpay.com/v1/checkout.js"
    script.async = true
    document.body.appendChild(script)

    return () => {
      document.body.removeChild(script)
    }
  }, [userSession, router])

  const handlePayment = async () => {
    if (!orderData || !selectedAddress || !user) return

    setIsProcessing(true)
    setPaymentStatus("processing")

    try {
      // Mock Razorpay payment
      const options = {
        key: "rzp_test_1234567890", // Demo key
        amount: Math.round(orderData.pricing.totalAmount * 100), // Amount in paise
        currency: "INR",
        name: "FoodieExpress",
        description: `Order from ${dataService.getRestaurantById(orderData.restaurantId)?.name}`,
        image: "/foodie-express-logo.jpg",
        handler: (response: any) => {
          // Payment successful
          handlePaymentSuccess(response.razorpay_payment_id)
        },
        prefill: {
          name: user.nickname,
          email: user.email,
          contact: user.phone,
        },
        notes: {
          address: `${selectedAddress.street}, ${selectedAddress.city}`,
        },
        theme: {
          color: "#ea580c", // Orange color
        },
        modal: {
          ondismiss: () => {
            setIsProcessing(false)
            setPaymentStatus("idle")
          },
        },
      }

      // For demo purposes, simulate payment success after 2 seconds
      setTimeout(() => {
        handlePaymentSuccess("pay_demo_" + Date.now())
      }, 2000)

      // Uncomment below for real Razorpay integration
      // const rzp = new window.Razorpay(options)
      // rzp.open()
    } catch (error) {
      setPaymentStatus("failed")
      setIsProcessing(false)
    }
  }

  const handlePaymentSuccess = (paymentId: string) => {
    try {
      // Create order in the system
      const order = dataService.createOrder({
        userId: user!.id,
        restaurantId: orderData.restaurantId,
        items: orderData.cart,
        status: "confirmed",
        itemsTotal: orderData.pricing.itemsTotal,
        gstAmount: orderData.pricing.gstAmount,
        platformFee: orderData.pricing.platformFee,
        deliveryFee: orderData.pricing.deliveryFee,
        totalAmount: orderData.pricing.totalAmount,
        deliveryAddress: selectedAddress!,
        paymentMethod: "razorpay",
        paymentStatus: "completed",
        estimatedDeliveryTime: new Date(Date.now() + 30 * 60 * 1000), // 30 minutes from now
      })

      setPaymentStatus("success")

      // Clear cart and order data
      sessionStorage.removeItem("cart")
      sessionStorage.removeItem("restaurantId")
      sessionStorage.removeItem("orderData")

      // Store order ID for confirmation page
      sessionStorage.setItem("completedOrderId", order.id)

      // Redirect to order confirmation after 2 seconds
      setTimeout(() => {
        router.push("/user/order-confirmation")
      }, 2000)
    } catch (error) {
      setPaymentStatus("failed")
    } finally {
      setIsProcessing(false)
    }
  }

  if (!orderData || !selectedAddress) {
    return (
      <UserRouteGuard>
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Loading payment details...</h2>
          </div>
        </div>
      </UserRouteGuard>
    )
  }

  const restaurant = dataService.getRestaurantById(orderData.restaurantId)

  return (
    <UserRouteGuard>
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center justify-between">
              <Button
                onClick={() => router.push("/user/cart")}
                variant="ghost"
                className="flex items-center space-x-2"
                disabled={isProcessing}
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Cart</span>
              </Button>
              <h1 className="text-xl font-semibold text-gray-900">Payment</h1>
              <div></div>
            </div>
          </div>
        </header>

        <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Payment Status */}
          {paymentStatus === "processing" && (
            <Alert className="mb-6 border-blue-200 bg-blue-50">
              <Clock className="h-4 w-4" />
              <AlertDescription className="text-blue-700">Processing your payment... Please wait.</AlertDescription>
            </Alert>
          )}

          {paymentStatus === "success" && (
            <Alert className="mb-6 border-green-200 bg-green-50">
              <CheckCircle className="h-4 w-4" />
              <AlertDescription className="text-green-700">
                Payment successful! Redirecting to order confirmation...
              </AlertDescription>
            </Alert>
          )}

          {paymentStatus === "failed" && (
            <Alert className="mb-6 border-red-200 bg-red-50">
              <AlertDescription className="text-red-700">Payment failed. Please try again.</AlertDescription>
            </Alert>
          )}

          {/* Order Summary */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
              <CardDescription>Review your order before payment</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Restaurant */}
              <div className="flex items-center justify-between">
                <span className="font-medium">Restaurant</span>
                <Badge variant="secondary">{restaurant?.name}</Badge>
              </div>

              {/* Items */}
              <div>
                <h4 className="font-medium mb-2">Items ({orderData.cart.length})</h4>
                <div className="space-y-2">
                  {orderData.cart.map((item: CartItem) => (
                    <div key={item.id} className="flex justify-between text-sm">
                      <span>
                        {item.foodItem.name} x {item.quantity}
                      </span>
                      <span>₹{(item.foodItem.price * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </div>

              <Separator />

              {/* Pricing Breakdown */}
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Items Total</span>
                  <span>₹{orderData.pricing.itemsTotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Delivery Fee</span>
                  <span>₹{orderData.pricing.deliveryFee.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>GST (18%)</span>
                  <span>₹{orderData.pricing.gstAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Platform Fee</span>
                  <span>₹{orderData.pricing.platformFee.toFixed(2)}</span>
                </div>
              </div>

              <Separator />

              <div className="flex justify-between font-semibold text-lg">
                <span>Total Amount</span>
                <span>₹{orderData.pricing.totalAmount.toFixed(2)}</span>
              </div>
            </CardContent>
          </Card>

          {/* Delivery Address */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Delivery Address</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="font-medium text-gray-900 mb-1">{selectedAddress.type.toUpperCase()}</div>
                <div className="text-gray-600">
                  {selectedAddress.street}
                  <br />
                  {selectedAddress.city}, {selectedAddress.state} - {selectedAddress.pincode}
                  {selectedAddress.landmark && (
                    <>
                      <br />
                      Near {selectedAddress.landmark}
                    </>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Payment Method */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <CreditCard className="h-5 w-5" />
                <span>Payment Method</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-8 bg-blue-600 rounded flex items-center justify-center">
                    <span className="text-white text-xs font-bold">RZP</span>
                  </div>
                  <div>
                    <div className="font-medium text-gray-900">Razorpay</div>
                    <div className="text-sm text-gray-600">Credit/Debit Card, UPI, Net Banking</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Demo Credentials */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Shield className="h-5 w-5" />
                <span>Demo Payment Credentials</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="bg-gray-50 p-4 rounded-lg space-y-2 text-sm">
                <p>
                  <strong>Test Card:</strong> 4111 1111 1111 1111
                </p>
                <p>
                  <strong>Expiry:</strong> Any future date
                </p>
                <p>
                  <strong>CVV:</strong> Any 3 digits
                </p>
                <p>
                  <strong>Name:</strong> Any name
                </p>
                <p className="text-xs text-gray-500 mt-2">
                  This is a demo environment. No real payment will be processed.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Pay Button */}
          <Button
            onClick={handlePayment}
            className="w-full bg-orange-600 hover:bg-orange-700 text-white h-12 text-lg font-medium"
            disabled={isProcessing || paymentStatus === "success"}
          >
            {isProcessing
              ? "Processing Payment..."
              : paymentStatus === "success"
                ? "Payment Successful!"
                : `Pay ₹${orderData.pricing.totalAmount.toFixed(2)}`}
          </Button>

          {/* Security Notice */}
          <div className="mt-4 text-center text-xs text-gray-500">
            <Shield className="h-4 w-4 inline mr-1" />
            Your payment is secured with 256-bit SSL encryption
          </div>
        </main>
      </div>
    </UserRouteGuard>
  )
}
