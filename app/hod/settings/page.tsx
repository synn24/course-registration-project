'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Switch } from '@/components/ui/switch'
import { Camera, Save, Mail, Bell, Lock, User, Shield, UserPlus } from 'lucide-react'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

export default function HodSettingsPage() {
  const [formData, setFormData] = useState({
    name: 'Dr. Johnson Ahmed',
    email: 'johnson.ahmed@university.edu',
    phoneNumber: '+234 800 9876 543',
    office: 'CS-101',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  
  const [notifications, setNotifications] = useState({
    emailAlerts: true,
    pushNotifications: true,
    dailySummary: true,
    securityAlerts: true
  })
  
  const [departmentSettings, setDepartmentSettings] = useState({
    autoApproveEligibleStudents: false,
    sendReminderToSupervisors: true,
    allowBatchProcessing: true,
    minimumCGPA: '2.0'
  })
  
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
  
  const handleDepartmentSettingChange = (name: string, value: any) => {
    setDepartmentSettings(prev => ({
      ...prev,
      [name]: value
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
  
  const handleDepartmentSettingsSave = (e: React.FormEvent) => {
    e.preventDefault()
    // Handle department settings update logic here
    console.log('Updating department settings...', departmentSettings)
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">Profile Settings</h1>
        <p className="mt-1 text-sm text-gray-500">
          Update your profile information and department preferences
        </p>
      </div>
      
      <div className="flex flex-col md:flex-row gap-6">
        {/* Profile card */}
        <div className="md:w-1/3">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle>Profile</CardTitle>
              <CardDescription>Your HOD profile information</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center text-center">
              <div className="relative mb-4">
                <Avatar className="h-24 w-24">
                  <AvatarImage src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80" />
                  <AvatarFallback>JA</AvatarFallback>
                </Avatar>
                <Button size="icon" className="rounded-full absolute bottom-0 right-0 size-8 bg-indigo-600 hover:bg-indigo-700">
                  <Camera className="h-4 w-4" />
                </Button>
              </div>
              <h3 className="font-medium text-lg">{formData.name}</h3>
              <p className="text-sm text-gray-500">Head of Department</p>
              <p className="text-sm text-gray-500 mt-1">Computer Science Department</p>
              <p className="text-sm text-gray-500 mt-1">Staff ID: HOD-2023-0012</p>
            </CardContent>
          </Card>
        </div>
        
        {/* Settings tabs */}
        <div className="flex-1">
          <Tabs defaultValue="account" className="w-full">
            <TabsList className="grid w-full grid-cols-4 mb-6">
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
              <TabsTrigger value="department">
                <Shield className="h-4 w-4 mr-2" />
                Department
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
                      <Label htmlFor="office">Office Location</Label>
                      <Input 
                        id="office" 
                        name="office"
                        value={formData.office}
                        onChange={handleChange}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label>Department</Label>
                      <Input 
                        value="Computer Science Department"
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
                        <p className="text-xs text-gray-500">Receive email notifications for new clearance and course registration requests</p>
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
                        <Label htmlFor="dailySummary">Daily Summary</Label>
                        <p className="text-xs text-gray-500">Receive daily summary of departmental activities</p>
                      </div>
                      <Switch 
                        id="dailySummary"
                        checked={notifications.dailySummary}
                        onCheckedChange={(checked) => handleNotificationChange('dailySummary', checked)}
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
            
            {/* Department Tab */}
            <TabsContent value="department">
              <Card>
                <form onSubmit={handleDepartmentSettingsSave}>
                  <CardHeader>
                    <CardTitle>Department Settings</CardTitle>
                    <CardDescription>
                      Configure department-specific settings for clearance and course registration
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label htmlFor="autoApproveEligibleStudents">Auto-Approve Eligible Students</Label>
                        <p className="text-xs text-gray-500">Automatically approve clearance for students who meet all requirements</p>
                      </div>
                      <Switch 
                        id="autoApproveEligibleStudents"
                        checked={departmentSettings.autoApproveEligibleStudents}
                        onCheckedChange={(checked) => handleDepartmentSettingChange('autoApproveEligibleStudents', checked)}
                      />
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label htmlFor="sendReminderToSupervisors">Send Reminders to Supervisors</Label>
                        <p className="text-xs text-gray-500">Send automatic reminders to supervisors for pending clearances</p>
                      </div>
                      <Switch 
                        id="sendReminderToSupervisors"
                        checked={departmentSettings.sendReminderToSupervisors}
                        onCheckedChange={(checked) => handleDepartmentSettingChange('sendReminderToSupervisors', checked)}
                      />
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label htmlFor="allowBatchProcessing">Allow Batch Processing</Label>
                        <p className="text-xs text-gray-500">Enable batch approval/rejection of multiple requests</p>
                      </div>
                      <Switch 
                        id="allowBatchProcessing"
                        checked={departmentSettings.allowBatchProcessing}
                        onCheckedChange={(checked) => handleDepartmentSettingChange('allowBatchProcessing', checked)}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label htmlFor="minimumCGPA">Minimum Required CGPA</Label>
                      <Select 
                        value={departmentSettings.minimumCGPA} 
                        onValueChange={(value) => handleDepartmentSettingChange('minimumCGPA', value)}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select minimum CGPA" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1.0">1.0</SelectItem>
                          <SelectItem value="1.5">1.5</SelectItem>
                          <SelectItem value="2.0">2.0 (Default)</SelectItem>
                          <SelectItem value="2.5">2.5</SelectItem>
                          <SelectItem value="3.0">3.0</SelectItem>
                        </SelectContent>
                      </Select>
                      <p className="text-xs text-gray-500">Minimum CGPA required for final year clearance</p>
                    </div>
                    
                    <div className="bg-indigo-50 border border-indigo-100 rounded-md p-4 mt-4">
                      <h3 className="text-sm font-medium text-indigo-800 flex items-center">
                        <UserPlus className="h-4 w-4 mr-2" />
                        Staff Management
                      </h3>
                      <p className="text-xs text-indigo-700 mt-1">
                        To manage department staff members, assign roles, or update permissions, please use the Admin Panel.
                      </p>
                      <Button 
                        variant="outline" 
                        size="sm"
                        className="mt-2 text-xs border-indigo-200 text-indigo-700 hover:bg-indigo-100"
                      >
                        Open Admin Panel
                      </Button>
                    </div>
                  </CardContent>
                  <CardFooter>
                    <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700">
                      <Shield className="h-4 w-4 mr-2" />
                      Save Department Settings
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