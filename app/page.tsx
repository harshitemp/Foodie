"use client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, Shield, Utensils, Smartphone } from "lucide-react"
import { useRouter } from "next/navigation"
import Script from "next/script"
import Image from "next/image"
import { motion } from "framer-motion"
import { useState, useEffect } from "react"

// Images from public folder
const carouselImages = [

    "/carousel4.jpg",
  "/carousel5.jpg",
  "/carousel2.jpg",
  "/carousel3.jpg",
]

export default function HomePage() {
  const router = useRouter()
  const [currentIndex, setCurrentIndex] = useState(0)

  // Autoplay carousel
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % carouselImages.length)
    }, 4000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-black to-gray-900 text-white">
      {/* External Script */}
      <Script 
        src="https://www.noupe.com/embed/01992d885ba97b129b1c1a28eb96b2d9c0b9.js" 
        strategy="afterInteractive" 
      />

      {/* Header */}
      <header className="backdrop-blur-md bg-white/10 border-b border-white/20 sticky top-0 z-50 shadow-lg">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Utensils className="h-8 w-8 text-orange-400" />
            <h1 className="text-3xl font-extrabold tracking-wide">Foodies</h1>
          </div>
          <p className="text-sm text-gray-300 hidden sm:block">
            Delicious Indian Food Delivered Fast
          </p>
        </div>
      </header>

      {/* Carousel */}
      <section className="relative w-full max-w-7xl mx-auto mt-12 overflow-hidden h-[600px] md:h-[650px]">
        <div className="relative flex justify-center items-center">
          {carouselImages.map((src, i) => {
            const isActive = i === currentIndex
            const offset = i - currentIndex

            return (
              <motion.div
                key={i}
                initial={{ scale: 0.85, opacity: 0 }}
                animate={{
                  scale: isActive ? 1.05 : 0.85,
                  opacity: isActive ? 1 : 0.5,
                  x: offset * 270
                }}
                transition={{ duration: 0.8 }}
                className="absolute rounded-3xl shadow-2xl overflow-hidden w-[80%] md:w-[70%] h-[550px] md:h-[650px]"
                style={{ zIndex: isActive ? 10 : 5 }}
              >
                <Image
                  src={src}
                  alt={`Carousel ${i + 1}`}
                  fill
                  className="object-cover"
                />
              </motion.div>
            )
          })}
        </div>

        {/* Bubbles / Dots - moved up */}
        <div className="absolute bottom-12 left-1/2 transform -translate-x-1/2 flex space-x-4">
          {carouselImages.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrentIndex(i)}
              className={`w-4 h-4 rounded-full transition-all duration-300 ${
                i === currentIndex ? "bg-orange-500 scale-125" : "bg-gray-500"
              }`}
            />
          ))}
        </div>
      </section>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-24">
        <div className="text-center mb-24">
          <h2 className="text-6xl font-extrabold bg-gradient-to-r from-orange-400 to-red-500 bg-clip-text text-transparent mb-6">
            Welcome to FoodieExpress
          </h2>
          <p className="text-xl md:text-2xl text-gray-300 max-w-4xl mx-auto">
            Experience authentic Indian flavors delivered straight to your door — fresh, fast, and full of taste.
          </p>
        </div>

        {/* User Type Selection */}
        <div className="grid md:grid-cols-2 gap-14 max-w-5xl mx-auto">
          {/* Admin Login Card */}
          <Card className="bg-white/10 border border-white/20 backdrop-blur-md hover:scale-105 hover:shadow-2xl transition-transform duration-300 rounded-3xl shadow-xl">
            <CardHeader className="text-center pb-6">
              <div className="mx-auto w-24 h-24 bg-red-500/20 rounded-full flex items-center justify-center mb-4">
                <Shield className="h-12 w-12 text-red-400" />
              </div>
              <CardTitle className="text-2xl md:text-3xl font-bold">Admin Portal</CardTitle>
              <CardDescription className="text-gray-300">
                Manage orders, users, and analytics
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="bg-white/5 p-5 rounded-lg border border-white/10">
                  <h4 className="font-semibold mb-2 text-lg">Admin Features:</h4>
                  <ul className="text-sm md:text-base text-gray-300 space-y-1">
                    <li>• Order management & confirmation</li>
                    <li>• User management (ban/activate)</li>
                    <li>• Revenue & analytics dashboard</li>
                    <li>• Export data to Excel</li>
                  </ul>
                </div>
                <Button
                  onClick={() => router.push("/admin/login")}
                  className="w-full bg-red-500 hover:bg-red-600 text-white font-semibold py-4 rounded-2xl text-lg"
                >
                  Admin Login
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* User Login Card */}
          <Card className="bg-white/10 border border-white/20 backdrop-blur-md hover:scale-105 hover:shadow-2xl transition-transform duration-300 rounded-3xl shadow-xl">
            <CardHeader className="text-center pb-6">
              <div className="mx-auto w-24 h-24 bg-orange-500/20 rounded-full flex items-center justify-center mb-4">
                <Smartphone className="h-12 w-12 text-orange-400" />
              </div>
              <CardTitle className="text-2xl md:text-3xl font-bold">Customer Portal</CardTitle>
              <CardDescription className="text-gray-300">
                Order delicious food with ease
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="bg-white/5 p-5 rounded-lg border border-white/10">
                  <h4 className="font-semibold mb-2 text-lg">Customer Features:</h4>
                  <ul className="text-sm md:text-base text-gray-300 space-y-1">
                    <li>• Voice search & ordering</li>
                    <li>• Browse restaurants & menus</li>
                    <li>• Secure payment with Razorpay</li>
                    <li>• Track orders & manage profile</li>
                  </ul>
                </div>
                <Button
                  onClick={() => router.push("/user/login")}
                  className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold py-4 rounded-2xl text-lg"
                >
                  Order Now
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Features Section */}
        <div className="mt-32 text-center">
          <h3 className="text-4xl md:text-5xl font-extrabold mb-14">Why Choose FoodieExpress?</h3>
          <div className="grid sm:grid-cols-3 gap-12">
            <div className="bg-white/10 p-8 rounded-3xl backdrop-blur-md border border-white/20 hover:shadow-2xl transition">
              <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-5">
                <Utensils className="h-8 w-8 text-green-400" />
              </div>
              <h4 className="font-semibold mb-2 text-xl">Authentic Indian Cuisine</h4>
              <p className="text-sm md:text-base text-gray-300">From North to South, East to West - all regional flavors</p>
            </div>
            <div className="bg-white/10 p-8 rounded-3xl backdrop-blur-md border border-white/20 hover:shadow-2xl transition">
              <div className="w-16 h-16 bg-blue-500/20 rounded-full flex items-center justify-center mx-auto mb-5">
                <Smartphone className="h-8 w-8 text-blue-400" />
              </div>
              <h4 className="font-semibold mb-2 text-xl">Voice Ordering</h4>
              <p className="text-sm md:text-base text-gray-300">Order with your voice - no typing required</p>
            </div>
            <div className="bg-white/10 p-8 rounded-3xl backdrop-blur-md border border-white/20 hover:shadow-2xl transition">
              <div className="w-16 h-16 bg-purple-500/20 rounded-full flex items-center justify-center mx-auto mb-5">
                <Users className="h-8 w-8 text-purple-400" />
              </div>
              <h4 className="font-semibold mb-2 text-xl">Fast Delivery</h4>
              <p className="text-sm md:text-base text-gray-300">Hot food delivered in 15-40 minutes</p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="backdrop-blur-md bg-white/10 border-t border-white/20 mt-24">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="text-center text-gray-400 text-sm md:text-base">
            <p>&copy; 2025 FoodieExpress. Made with ❤️ for Indian food lovers.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
