'use client'

import { useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Switch } from '@/components/ui/switch'
import { Camera, Save, Mail, Bell, Lock, User, Shield } from 'lucide-react'

export default function StaffSettingsPage() {
  const searchParams = useSearchParams()
  const department = searchParams.get('dept') || 'staff'
  const departmentName = getDepartmentName(department)
  
  const [formData, setFormData] = useState({
    name: 'Sarah Johnson',
    email: 'sarah.johnson@university.edu',
    phoneNumber: '+234 800 1234 567',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  
  const [notifications, setNotifications] = useState({
    emailAlerts: true,
    pushNotifications: false,
    monthlyReport: true,
    securityAlerts: true
  })
  
  // Helper function to get department display name
  function getDepartmentName(dept: string) {
    switch (dept.toLowerCase()) {
      case 'library': return 'Library Department'
      case 'bursary': return 'Bursary Department'
      case 'security': return 'Security Department'
      case 'sport': return 'Sport Department'
      case 'student-affairs': return 'Student Affairs Department'
      case 'ict': return 'ICT Department'
      default: return 'Department Staff'
    }
  }
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }
  
  const handleNotificationChange = (name: string, checked: boolean) => {
    setNotifications(prev => ({
      ...prev,
      [name]: checked
    }))
  }
  
  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault()
    // Handle profile update logic here
    console.log('Saving profile...', formData)
  }
  
  const handlePasswordSave = (e: React.FormEvent) => {
    e.preventDefault()
    // Handle password update logic here
    console.log('Updating password...')
  }
  
  const handleNotificationSave = (e: React.FormEvent) => {
    e.preventDefault()
    // Handle notification settings update logic here
    console.log('Updating notifications...', notifications)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">Profile Settings</h1>
        <p className="mt-1 text-sm text-gray-500">
          Update your profile information and preferences
        </p>
      </div>
      
      <div className="flex flex-col md:flex-row gap-6">
        {/* Profile card */}
        <div className="md:w-1/3">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle>Profile</CardTitle>
              <CardDescription>Your staff profile information</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center text-center">
              <div className="relative mb-4">
                <Avatar className="h-24 w-24">
                  <AvatarImage src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80" />
                  <AvatarFallback>SJ</AvatarFallback>
                </Avatar>
                <Button size="icon" className="rounded-full absolute bottom-0 right-0 size-8 bg-indigo-600 hover:bg-indigo-700">
                  <Camera className="h-4 w-4" />
                </Button>
              </div>
              <h3 className="font-medium text-lg">{formData.name}</h3>
              <p className="text-sm text-gray-500">{departmentName}</p>
              <p className="text-sm text-gray-500 mt-1">Staff ID: STF-2023-0045</p>
            </CardContent>
          </Card>
        </div>
        
        {/* Settings tabs */}
        <div className="flex-1">
          <Tabs defaultValue="account" className="w-full">
            <TabsList className="grid w-full grid-cols-3 mb-6">
              <TabsTrigger value="account">
                <User className="h-4 w-4 mr-2" />
                Account
              </TabsTrigger>
              <TabsTrigger value="password">
                <Lock className="h-4 w-4 mr-2" />
                Password
              </TabsTrigger>
              <TabsTrigger value="notifications">
                <Bell className="h-4 w-4 mr-2" />
                Notifications
              </TabsTrigger>
            </TabsList>
            
            {/* Account Tab */}
            <TabsContent value="account">
              <Card>
                <form onSubmit={handleProfileSave}>
                  <CardHeader>
                    <CardTitle>Account Information</CardTitle>
                    <CardDescription>
                      Update your personal information and contact details
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Full Name</Label>
                      <Input 
                        id="name" 
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="email">Email Address</Label>
                      <Input 
                        id="email" 
                        name="email"
                        type="email"
                        value={formData.email}
                        onChange={handleChange}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="phoneNumber">Phone Number</Label>
                      <Input 
                        id="phoneNumber" 
                        name="phoneNumber"
                        value={formData.phoneNumber}
                        onChange={handleChange}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label>Department</Label>
                      <Input 
                        value={departmentName}
                        disabled
                        className="bg-gray-50"
                      />
                      <p className="text-xs text-gray-500">Department cannot be changed. Contact system administrator.</p>
                    </div>
                  </CardContent>
                  <CardFooter>
                    <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700">
                      <Save className="h-4 w-4 mr-2" />
                      Save Changes
                    </Button>
                  </CardFooter>
                </form>
              </Card>
            </TabsContent>
            
            {/* Password Tab */}
            <TabsContent value="password">
              <Card>
                <form onSubmit={handlePasswordSave}>
                  <CardHeader>
                    <CardTitle>Change Password</CardTitle>
                    <CardDescription>
                      Update your password to enhance account security
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="currentPassword">Current Password</Label>
                      <Input 
                        id="currentPassword" 
                        name="currentPassword"
                        type="password"
                        value={formData.currentPassword}
                        onChange={handleChange}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="newPassword">New Password</Label>
                      <Input 
                        id="newPassword" 
                        name="newPassword"
                        type="password"
                        value={formData.newPassword}
                        onChange={handleChange}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="confirmPassword">Confirm New Password</Label>
                      <Input 
                        id="confirmPassword" 
                        name="confirmPassword"
                        type="password"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                      />
                    </div>
                  </CardContent>
                  <CardFooter>
                    <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700">
                      <Lock className="h-4 w-4 mr-2" />
                      Update Password
                    </Button>
                  </CardFooter>
                </form>
              </Card>
            </TabsContent>
            
            {/* Notifications Tab */}
            <TabsContent value="notifications">
              <Card>
                <form onSubmit={handleNotificationSave}>
                  <CardHeader>
                    <CardTitle>Notification Settings</CardTitle>
                    <CardDescription>
                      Configure how you want to receive notifications
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label htmlFor="emailAlerts">Email Alerts</Label>
                        <p className="text-xs text-gray-500">Receive email notifications for new clearance requests</p>
                      </div>
                      <Switch 
                        id="emailAlerts"
                        checked={notifications.emailAlerts}
                        onCheckedChange={(checked) => handleNotificationChange('emailAlerts', checked)}
                      />
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label htmlFor="pushNotifications">Push Notifications</Label>
                        <p className="text-xs text-gray-500">Receive browser notifications when logged in</p>
                      </div>
                      <Switch 
                        id="pushNotifications"
                        checked={notifications.pushNotifications}
                        onCheckedChange={(checked) => handleNotificationChange('pushNotifications', checked)}
                      />
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label htmlFor="monthlyReport">Monthly Report</Label>
                        <p className="text-xs text-gray-500">Receive monthly summary of your clearance activities</p>
                      </div>
                      <Switch 
                        id="monthlyReport"
                        checked={notifications.monthlyReport}
                        onCheckedChange={(checked) => handleNotificationChange('monthlyReport', checked)}
                      />
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label htmlFor="securityAlerts">Security Alerts</Label>
                        <p className="text-xs text-gray-500">Receive alerts about account security</p>
                      </div>
                      <Switch 
                        id="securityAlerts"
                        checked={notifications.securityAlerts}
                        onCheckedChange={(checked) => handleNotificationChange('securityAlerts', checked)}
                      />
                    </div>
                  </CardContent>
                  <CardFooter>
                    <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700">
                      <Bell className="h-4 w-4 mr-2" />
                      Save Preferences
                    </Button>
                  </CardFooter>
                </form>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  )
} 