"use client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, Shield, Utensils, Smartphone } from "lucide-react"
import { useRouter } from "next/navigation"
import Script from "next/script"   // ✅ import Script

export default function HomePage() {
  const router = useRouter()

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50">
      {/* ✅ External Script */}
      <Script 
        src="https://www.noupe.com/embed/01992d885ba97b129b1c1a28eb96b2d9c0b9.js" 
        strategy="afterInteractive" 
      />

      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Utensils className="h-8 w-8 text-orange-600" />
              <h1 className="text-2xl font-bold text-gray-900">Foodies</h1>
            </div>
            <p className="text-sm text-gray-600 hidden sm:block">
              Delicious Indian Food Delivered Fast
            </p>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-900 mb-4 text-balance">Welcome to FoodieExpress</h2>
          <p className="text-xl text-gray-600 text-balance">Your favorite Indian cuisine delivered fresh and fast</p>
        </div>

        {/* User Type Selection */}
        <div className="grid md:grid-cols-2 gap-8 max-w-2xl mx-auto">
          {/* Admin Login Card */}
          <Card className="hover:shadow-lg transition-shadow cursor-pointer border-2 hover:border-orange-200">
            <CardHeader className="text-center pb-4">
              <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
                <Shield className="h-8 w-8 text-red-600" />
              </div>
              <CardTitle className="text-2xl font-bold text-gray-900">Admin Portal</CardTitle>
              <CardDescription className="text-gray-600">Manage orders, users, and analytics</CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="space-y-4">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-gray-900 mb-2">Admin Features:</h4>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• Order management & confirmation</li>
                    <li>• User management (ban/activate)</li>
                    <li>• Revenue & analytics dashboard</li>
                    <li>• Export data to Excel</li>
                  </ul>
                </div>
                <Button
                  onClick={() => router.push("/admin/login")}
                  className="w-full bg-red-600 hover:bg-red-700 text-white"
                  size="lg"
                >
                  Admin Login
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* User Login Card */}
          <Card className="hover:shadow-lg transition-shadow cursor-pointer border-2 hover:border-orange-200">
            <CardHeader className="text-center pb-4">
              <div className="mx-auto w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mb-4">
                <Smartphone className="h-8 w-8 text-orange-600" />
              </div>
              <CardTitle className="text-2xl font-bold text-gray-900">Customer Portal</CardTitle>
              <CardDescription className="text-gray-600">Order delicious food with ease</CardDescription>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="space-y-4">
                <div className="bg-gray-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-gray-900 mb-2">Customer Features:</h4>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• Voice search & ordering</li>
                    <li>• Browse restaurants & menus</li>
                    <li>• Secure payment with Razorpay</li>
                    <li>• Track orders & manage profile</li>
                  </ul>
                </div>
                <Button
                  onClick={() => router.push("/user/login")}
                  className="w-full bg-orange-600 hover:bg-orange-700 text-white"
                  size="lg"
                >
                  Order Now
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Features Section */}
        <div className="mt-16 text-center">
          <h3 className="text-2xl font-bold text-gray-900 mb-8">Why Choose FoodieExpress?</h3>
          <div className="grid sm:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Utensils className="h-6 w-6 text-green-600" />
              </div>
              <h4 className="font-semibold text-gray-900 mb-2">Authentic Indian Cuisine</h4>
              <p className="text-sm text-gray-600">From North to South, East to West - all regional flavors</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Smartphone className="h-6 w-6 text-blue-600" />
              </div>
              <h4 className="font-semibold text-gray-900 mb-2">Voice Ordering</h4>
              <p className="text-sm text-gray-600">Order with your voice - no typing required</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm">
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="h-6 w-6 text-purple-600" />
              </div>
              <h4 className="font-semibold text-gray-900 mb-2">Fast Delivery</h4>
              <p className="text-sm text-gray-600">Hot food delivered in 15-40 minutes</p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center text-gray-600">
            <p>&copy; 2024 FoodieExpress. Made with ❤️ for Indian food lovers.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
