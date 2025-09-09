"use client"
import { useState } from "react"
import type React from "react"

import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Smartphone, Mail, ArrowLeft, Utensils } from "lucide-react"
import { dataService } from "@/lib/data-service"
import Link from "next/link"

export default function UserLoginPage() {
  const [contact, setContact] = useState("")
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const isEmail = (value: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
  }

  const isPhone = (value: string) => {
    return /^[+]?[0-9]{10,15}$/.test(value.replace(/\s/g, ""))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setIsLoading(true)

    try {
      if (!contact.trim()) {
        setError("Please enter your email or phone number")
        return
      }

      const cleanContact = contact.trim()

      if (!isEmail(cleanContact) && !isPhone(cleanContact)) {
        setError("Please enter a valid email or phone number")
        return
      }

      // Check if user exists
      const existingUser = dataService.getUserByContact(cleanContact)

      if (!existingUser) {
        setError("Account not found. Please create an account first.")
        return
      }

      if (!existingUser.isActive) {
        setError("Your account has been suspended. Please contact support.")
        return
      }

      // Generate OTP
      const otp = dataService.generateOTP(cleanContact)
      console.log(`[v0] Generated OTP for ${cleanContact}: ${otp}`) // For demo purposes

      // Store contact in session for OTP verification
      sessionStorage.setItem("loginContact", cleanContact)
      sessionStorage.setItem("loginFlow", "existing")

      // Redirect to OTP verification
      router.push("/user/verify-otp")
    } catch (err) {
      setError("An error occurred. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Back to Home Link */}
        <div className="mb-6">
          <Link
            href="/"
            className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="h-4 w-4 mr-1" />
            Back to Home
          </Link>
        </div>

        <Card className="shadow-lg border-0">
          <CardHeader className="text-center pb-6">
            <div className="mx-auto w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mb-4">
              <Utensils className="h-8 w-8 text-orange-600" />
            </div>
            <CardTitle className="text-2xl font-bold text-gray-900">Welcome Back</CardTitle>
            <CardDescription className="text-gray-600">Sign in to order delicious food</CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <Alert className="border-red-200 bg-red-50">
                  <AlertDescription className="text-red-700">{error}</AlertDescription>
                </Alert>
              )}

              <div className="space-y-2">
                <Label htmlFor="contact" className="text-sm font-medium text-gray-700">
                  Email or Phone Number
                </Label>
                <div className="relative">
                  <Input
                    id="contact"
                    type="text"
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder="Enter email or phone number"
                    className="h-11 pl-10"
                    disabled={isLoading}
                  />
                  <div className="absolute left-3 top-1/2 -translate-y-1/2">
                    {contact && isEmail(contact) ? (
                      <Mail className="h-4 w-4 text-gray-400" />
                    ) : (
                      <Smartphone className="h-4 w-4 text-gray-400" />
                    )}
                  </div>
                </div>
                <p className="text-xs text-gray-500">We'll send you an OTP to verify your identity</p>
              </div>

              <Button
                type="submit"
                className="w-full h-11 bg-orange-600 hover:bg-orange-700 text-white font-medium"
                disabled={isLoading}
              >
                {isLoading ? "Sending OTP..." : "Send OTP"}
              </Button>
            </form>

            {/* Create Account Link */}
            <div className="mt-6 text-center">
              <p className="text-sm text-gray-600">
                Don't have an account?{" "}
                <Link href="/user/signup" className="text-orange-600 hover:text-orange-700 font-medium">
                  Create Account
                </Link>
              </p>
            </div>

            {/* Demo Users */}
            <div className="mt-6 p-4 bg-gray-50 rounded-lg">
              <h4 className="text-sm font-medium text-gray-700 mb-2">Demo Users:</h4>
              <div className="text-sm text-gray-600 space-y-1">
                <p>
                  <strong>Email:</strong> harshithapoojari123@gmail.com
                </p>
                <p>
                  <strong>Phone:</strong> +919876543210
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
