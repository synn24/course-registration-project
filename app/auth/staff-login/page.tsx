'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { AtSign, Lock, Eye, EyeOff } from 'lucide-react'
import { FedpoffaLogo } from '@/components/ui/fedpoffa-logo'
import { FutminnaLogo } from '@/components/ui/futminna-logo'

export default function StaffLoginPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  })
  const [errors, setErrors] = useState({
    username: '',
    password: '',
    general: ''
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
    
    // Clear error when user types
    if (errors[name as keyof typeof errors]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }))
    }
  }

  const validate = () => {
    const newErrors = {
      username: '',
      password: '',
      general: ''
    }
    
    if (!formData.username.trim()) {
      newErrors.username = 'Username or email is required'
    }
    
    if (!formData.password) {
      newErrors.password = 'Password is required'
    }
    
    setErrors(newErrors)
    return !Object.values(newErrors).some(error => error !== '')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validate()) return
    
    setIsLoading(true)
    
    try {
      // In a real application, this would be an actual API call
      // Simulate API call with a timeout
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      // Mock authentication logic - in a real app, this would verify credentials against a backend
      // For demo purposes, we're using simple credential checks:
      
      // HOD users
      if ((formData.username === 'hod@dept.edu' || formData.username === 'hod') && formData.password === 'password') {
        router.push('/hod/dashboard')
      } 
      // Library staff
      else if ((formData.username === 'library@staff.edu' || formData.username === 'library') && formData.password === 'password') {
        router.push('/staff/dashboard?dept=library')
      }
      // Bursary staff
      else if ((formData.username === 'bursary@staff.edu' || formData.username === 'bursary') && formData.password === 'password') {
        router.push('/staff/dashboard?dept=bursary')
      }
      // Security staff
      else if ((formData.username === 'security@staff.edu' || formData.username === 'security') && formData.password === 'password') {
        router.push('/staff/dashboard?dept=security')
      }
      else {
        setErrors(prev => ({
          ...prev,
          general: 'Invalid username or password'
        }))
      }
    } catch (error) {
      setErrors(prev => ({
        ...prev,
        general: 'An error occurred. Please try again.'
      }))
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8">
            <FutminnaLogo className="w-12 h-12" />
          </div>
          {/* <span className="text-lg font-medium">FUTMINNA</span> */}
        </div>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8">
            <FedpoffaLogo className="w-12 h-12"  />
          </div>
          {/* <span className="text-lg font-medium">FEDPOFFA</span> */}
        </div>
      </header>
      
      <main className="flex-1 flex items-center justify-center p-6">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center pb-2">
            <CardTitle className="text-2xl font-bold text-gray-900">Staff Login</CardTitle>
            <CardDescription className="text-gray-500">
              Access your department&apos;s clearance panel
            </CardDescription>
          </CardHeader>
          
          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-4 pt-4">
              {errors.general && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded-md text-sm">
                  {errors.general}
                </div>
              )}
              
              <div className="space-y-1.5">
                <Label htmlFor="username">Username or Email</Label>
                <div className="relative">
                  <Input
                    id="username"
                    name="username"
                    placeholder="Enter your username or email"
                    value={formData.username}
                    onChange={handleChange}
                    className={`pl-9 ${errors.username ? 'border-red-500' : ''}`}
                  />
                  <AtSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                </div>
                {errors.username && <p className="text-red-500 text-xs">{errors.username}</p>}
              </div>
              
              <div className="space-y-1.5">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleChange}
                    className={`pl-9 ${errors.password ? 'border-red-500' : ''}`}
                  />
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-0 top-0 h-full px-3 text-gray-400 hover:text-gray-500"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    <span className="sr-only">Toggle password visibility</span>
                  </Button>
                </div>
                {errors.password && <p className="text-red-500 text-xs">{errors.password}</p>}
              </div>
            </CardContent>
            
            <CardFooter className="flex-col gap-3">
              <Button 
                type="submit" 
                className="w-full bg-indigo-600 hover:bg-indigo-700"
                disabled={isLoading}
              >
                {isLoading ? "Signing in..." : "Sign In"}
              </Button>
              
              <div className="text-center text-sm text-gray-500">
                <span>For demo purposes:</span>
                <ul className="mt-1">
                  <li><strong>HOD:</strong> hod / password</li>
                  <li><strong>Library:</strong> library / password</li>
                  <li><strong>Bursary:</strong> bursary / password</li>
                </ul>
              </div>
            </CardFooter>
          </form>
        </Card>
      </main>
      
      <footer className="bg-white border-t border-gray-200 py-4 text-center text-sm text-gray-500">
        <p>© {new Date().getFullYear()} Federal University of Technology, Minna. All rights reserved.</p>
      </footer>
    </div>
  )
} 