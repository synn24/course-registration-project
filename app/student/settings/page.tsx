'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/lib/hooks/useAuth'
import { supabase } from '@/lib/supabase/client'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Switch } from '@/components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { 
  User, 
  Lock, 
  Bell, 
  Save, 
  Camera, 
  AlertCircle, 
  Check,
  Loader2,
  Mail,
  Phone,
  MapPin,
  Calendar,
  GraduationCap,
  Hash,
  Building
} from 'lucide-react'

// Define Department type
interface Department {
  id: string
  name: string
  code: string
  faculty: string
}

export default function StudentSettingsPage() {
  const { profile, loading: authLoading } = useAuth()
  const [activeTab, setActiveTab] = useState('profile')
  const [isSaving, setIsSaving] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [department, setDepartment] = useState<Department | null>(null)
  const [loadingDepartment, setLoadingDepartment] = useState(false)

  // Helper function to split full name into parts
  const splitFullName = (fullName?: string) => {
    if (!fullName) return { first: '', middle: '', last: '' }
    const parts = fullName.split(' ').filter(Boolean)
    if (parts.length === 1) return { first: parts[0], middle: '', last: '' }
    if (parts.length === 2) return { first: parts[0], middle: '', last: parts[1] }
    return { first: parts[0], middle: parts.slice(1, -1).join(' '), last: parts[parts.length - 1] }
  }

  // Get name parts from profile
  const getNameParts = () => {
    if (profile?.first_name || profile?.last_name) {
      return {
        first: profile.first_name || '',
        middle: profile.middle_name || '',
        last: profile.last_name || ''
      }
    }
    // Fallback to splitting full_name if separate fields don't exist
    return splitFullName((profile as any)?.full_name)
  }

  const nameParts = getNameParts()

  // Form states
  const [profileForm, setProfileForm] = useState({
    first_name: nameParts.first,
    middle_name: nameParts.middle,
    last_name: nameParts.last,
    email: profile?.email || '',
    phone_number: profile?.phone_number || '',
    gender: profile?.gender || '',
    marital_status: profile?.marital_status || '',
    nationality: profile?.nationality || '',
    state_of_origin: profile?.state_of_origin || '',
    bio: ''
  })

  // Fetch department data
  useEffect(() => {
    const fetchDepartment = async () => {
      if (!profile?.department_id) return
      
      setLoadingDepartment(true)
      try {
        const { data, error } = await supabase
          .from('departments')
          .select('*')
          .eq('id', profile.department_id)
          .single()
        
        if (error) {
          console.error('Error fetching department:', error)
        } else if (data) {
          setDepartment(data)
        }
      } catch (err) {
        console.error('Failed to fetch department:', err)
      } finally {
        setLoadingDepartment(false)
      }
    }
    
    fetchDepartment()
  }, [profile?.department_id])

  const [passwordForm, setPasswordForm] = useState({
    current_password: '',
    new_password: '',
    confirm_password: ''
  })

  const [notificationSettings, setNotificationSettings] = useState({
    email_notifications: true,
    sms_notifications: false,
    course_updates: true,
    clearance_updates: true,
    payment_reminders: true,
    announcement_alerts: true
  })

  const getInitials = (firstName?: string, lastName?: string) => {
    // If we have separate name fields
    if (firstName || lastName) {
      const initials = `${firstName?.[0] || ''}${lastName?.[0] || ''}`
      return initials.toUpperCase() || 'ST'
    }
    
    // Fallback to full_name if available
    const fullName = (profile as any)?.full_name
    if (fullName) {
      const parts = fullName.split(' ').filter(Boolean)
      const initials = parts.length >= 2 
        ? `${parts[0][0]}${parts[parts.length - 1][0]}`
        : parts[0]?.[0] || ''
      return initials.toUpperCase() || 'ST'
    }
    
    return 'ST'
  }

  const getFullName = () => {
    // If we have separate name fields
    if (profile?.first_name || profile?.middle_name || profile?.last_name) {
      const parts = [profile?.first_name, profile?.middle_name, profile?.last_name].filter(Boolean)
      return parts.join(' ') || 'Student'
    }
    
    // Fallback to full_name if available
    return (profile as any)?.full_name || 'Student'
  }

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)
    setErrors({})
    setSaveSuccess(false)

    // Simulate API call
    setTimeout(() => {
      setIsSaving(false)
      setSaveSuccess(true)
      setTimeout(() => setSaveSuccess(false), 3000)
    }, 1500)
  }

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrors({})
    
    // Validate passwords
    if (passwordForm.new_password !== passwordForm.confirm_password) {
      setErrors({ confirm_password: 'Passwords do not match' })
      return
    }
    
    if (passwordForm.new_password.length < 8) {
      setErrors({ new_password: 'Password must be at least 8 characters' })
      return
    }

    setIsSaving(true)
    
    // Simulate API call
    setTimeout(() => {
      setIsSaving(false)
      setSaveSuccess(true)
      setPasswordForm({
        current_password: '',
        new_password: '',
        confirm_password: ''
      })
      setTimeout(() => setSaveSuccess(false), 3000)
    }, 1500)
  }

  const handleNotificationSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)
    
    // Simulate API call
    setTimeout(() => {
      setIsSaving(false)
      setSaveSuccess(true)
      setTimeout(() => setSaveSuccess(false), 3000)
    }, 1500)
  }

  if (authLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-600">Manage your account settings and preferences</p>
      </div>

      {/* Success Alert */}
      {saveSuccess && (
        <Alert className="bg-green-50 border-green-200">
          <Check className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-800">
            Your changes have been saved successfully.
          </AlertDescription>
        </Alert>
      )}

      {/* Settings Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid grid-cols-3 w-full max-w-md">
          <TabsTrigger value="profile" className="flex items-center gap-2">
            <User className="h-4 w-4" />
            Profile
          </TabsTrigger>
          <TabsTrigger value="password" className="flex items-center gap-2">
            <Lock className="h-4 w-4" />
            Password
          </TabsTrigger>
          <TabsTrigger value="notifications" className="flex items-center gap-2">
            <Bell className="h-4 w-4" />
            Notifications
          </TabsTrigger>
        </TabsList>

        {/* Profile Tab */}
        <TabsContent value="profile" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Profile Information</CardTitle>
              <CardDescription>
                Update your personal information and contact details
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleProfileSubmit} className="space-y-6">
                {/* Avatar Section */}
                <div className="flex items-center gap-6">
                  <Avatar className="w-24 h-24">
                    <AvatarImage src={profile?.avatar_url || undefined} />
                    <AvatarFallback className="text-2xl bg-indigo-100 text-indigo-700">
                      {getInitials(profile?.first_name, profile?.last_name)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="font-medium text-gray-900">{getFullName()}</h3>
                    <p className="text-sm text-gray-500">{profile?.matric_number}</p>
                    <Button type="button" variant="outline" size="sm" className="mt-2">
                      <Camera className="h-4 w-4 mr-2" />
                      Change Photo
                    </Button>
                  </div>
                </div>

                {/* Basic Information */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="first_name">First Name</Label>
                    <Input
                      id="first_name"
                      value={profileForm.first_name}
                      onChange={(e) => setProfileForm(prev => ({ ...prev, first_name: e.target.value }))}
                      placeholder="John"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="middle_name">Middle Name</Label>
                    <Input
                      id="middle_name"
                      value={profileForm.middle_name}
                      onChange={(e) => setProfileForm(prev => ({ ...prev, middle_name: e.target.value }))}
                      placeholder="Doe"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="last_name">Last Name</Label>
                    <Input
                      id="last_name"
                      value={profileForm.last_name}
                      onChange={(e) => setProfileForm(prev => ({ ...prev, last_name: e.target.value }))}
                      placeholder="Smith"
                    />
                  </div>
                </div>

                {/* Contact Information */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input
                        id="email"
                        type="email"
                        value={profileForm.email}
                        onChange={(e) => setProfileForm(prev => ({ ...prev, email: e.target.value }))}
                        className="pl-10"
                        placeholder="student@edu.ng"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input
                        id="phone"
                        type="tel"
                        value={profileForm.phone_number}
                        onChange={(e) => setProfileForm(prev => ({ ...prev, phone_number: e.target.value }))}
                        className="pl-10"
                        placeholder="+234 801 234 5678"
                      />
                    </div>
                  </div>
                </div>

                {/* Personal Details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="gender">Gender</Label>
                    <Select 
                      value={profileForm.gender}
                      onValueChange={(value) => setProfileForm(prev => ({ ...prev, gender: value }))}
                    >
                      <SelectTrigger id="gender">
                        <SelectValue placeholder="Select gender" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Male">Male</SelectItem>
                        <SelectItem value="Female">Female</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="marital_status">Marital Status</Label>
                    <Select 
                      value={profileForm.marital_status}
                      onValueChange={(value) => setProfileForm(prev => ({ ...prev, marital_status: value }))}
                    >
                      <SelectTrigger id="marital_status">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Single">Single</SelectItem>
                        <SelectItem value="Married">Married</SelectItem>
                        <SelectItem value="Divorced">Divorced</SelectItem>
                        <SelectItem value="Widowed">Widowed</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Location Information */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="nationality">Nationality</Label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input
                        id="nationality"
                        value={profileForm.nationality}
                        onChange={(e) => setProfileForm(prev => ({ ...prev, nationality: e.target.value }))}
                        className="pl-10"
                        placeholder="Nigerian"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="state">State of Origin</Label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      <Input
                        id="state"
                        value={profileForm.state_of_origin}
                        onChange={(e) => setProfileForm(prev => ({ ...prev, state_of_origin: e.target.value }))}
                        className="pl-10"
                        placeholder="Lagos"
                      />
                    </div>
                  </div>
                </div>

                {/* Bio */}
                <div className="space-y-2">
                  <Label htmlFor="bio">Bio</Label>
                  <Textarea
                    id="bio"
                    value={profileForm.bio}
                    onChange={(e) => setProfileForm(prev => ({ ...prev, bio: e.target.value }))}
                    placeholder="Tell us a little about yourself..."
                    rows={4}
                  />
                </div>

                {/* Academic Information (Read-only) */}
                <div className="space-y-4 pt-4 border-t">
                  <h3 className="font-medium text-gray-900">Academic Information</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Matric Number</Label>
                      <div className="flex items-center gap-2 p-2 bg-gray-50 rounded-md">
                        <Hash className="h-4 w-4 text-gray-400" />
                        <span className="text-sm text-gray-700">{profile?.matric_number || 'N/A'}</span>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Level</Label>
                      <div className="flex items-center gap-2 p-2 bg-gray-50 rounded-md">
                        <Calendar className="h-4 w-4 text-gray-400" />
                        <span className="text-sm text-gray-700">{profile?.level ? `${profile.level} Level` : 'N/A'}</span>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Department</Label>
                      <div className="flex items-center gap-2 p-2 bg-gray-50 rounded-md">
                        <GraduationCap className="h-4 w-4 text-gray-400" />
                        {loadingDepartment ? (
                          <span className="text-sm text-gray-500">Loading...</span>
                        ) : (
                          <span className="text-sm text-gray-700">{department?.name || 'N/A'}</span>
                        )}
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Faculty</Label>
                      <div className="flex items-center gap-2 p-2 bg-gray-50 rounded-md">
                        <Building className="h-4 w-4 text-gray-400" />
                        {loadingDepartment ? (
                          <span className="text-sm text-gray-500">Loading...</span>
                        ) : (
                          <span className="text-sm text-gray-700">{department?.faculty || 'N/A'}</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Submit Button */}
                <div className="flex justify-end">
                  <Button type="submit" disabled={isSaving} className='bg-indigo-500 hover:bg-indigo-600'>
                    {isSaving ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4 mr-2" />
                        Save Changes
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Password Tab */}
        <TabsContent value="password" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Change Password</CardTitle>
              <CardDescription>
                Update your password to keep your account secure
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handlePasswordSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="current_password">Current Password</Label>
                  <Input
                    id="current_password"
                    type="password"
                    value={passwordForm.current_password}
                    onChange={(e) => setPasswordForm(prev => ({ ...prev, current_password: e.target.value }))}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="new_password">New Password</Label>
                  <Input
                    id="new_password"
                    type="password"
                    value={passwordForm.new_password}
                    onChange={(e) => setPasswordForm(prev => ({ ...prev, new_password: e.target.value }))}
                    required
                  />
                  {errors.new_password && (
                    <p className="text-sm text-red-600">{errors.new_password}</p>
                  )}
                  <p className="text-xs text-gray-500">
                    Password must be at least 8 characters long
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirm_password">Confirm New Password</Label>
                  <Input
                    id="confirm_password"
                    type="password"
                    value={passwordForm.confirm_password}
                    onChange={(e) => setPasswordForm(prev => ({ ...prev, confirm_password: e.target.value }))}
                    required
                  />
                  {errors.confirm_password && (
                    <p className="text-sm text-red-600">{errors.confirm_password}</p>
                  )}
                </div>

                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    Make sure your password is strong and unique. We recommend using a combination of letters, numbers, and symbols.
                  </AlertDescription>
                </Alert>

                <div className="flex justify-end">
                  <Button type="submit" disabled={isSaving} className='bg-indigo-500 hover:bg-indigo-600'>
                    {isSaving ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Updating...
                      </>
                    ) : (
                      <>
                        <Lock className="h-4 w-4 mr-2" />
                        Update Password
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notifications Tab */}
        <TabsContent value="notifications" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Notification Preferences</CardTitle>
              <CardDescription>
                Choose how you want to receive updates and notifications
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleNotificationSubmit} className="space-y-6">
                {/* Communication Channels */}
                <div className="space-y-4">
                  <h3 className="font-medium text-gray-900">Communication Channels</h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label htmlFor="email_notifications">Email Notifications</Label>
                        <p className="text-sm text-gray-500">Receive updates via email</p>
                      </div>
                      <Switch
                        id="email_notifications"
                        checked={notificationSettings.email_notifications}
                        onCheckedChange={(checked) => 
                          setNotificationSettings(prev => ({ ...prev, email_notifications: checked }))
                        }
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label htmlFor="sms_notifications">SMS Notifications</Label>
                        <p className="text-sm text-gray-500">Receive updates via SMS</p>
                      </div>
                      <Switch
                        id="sms_notifications"
                        checked={notificationSettings.sms_notifications}
                        onCheckedChange={(checked) => 
                          setNotificationSettings(prev => ({ ...prev, sms_notifications: checked }))
                        }
                      />
                    </div>
                  </div>
                </div>

                {/* Notification Types */}
                <div className="space-y-4">
                  <h3 className="font-medium text-gray-900">Notification Types</h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label htmlFor="course_updates">Course Updates</Label>
                        <p className="text-sm text-gray-500">Notifications about course registration and changes</p>
                      </div>
                      <Switch
                        id="course_updates"
                        checked={notificationSettings.course_updates}
                        onCheckedChange={(checked) => 
                          setNotificationSettings(prev => ({ ...prev, course_updates: checked }))
                        }
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label htmlFor="clearance_updates">Clearance Updates</Label>
                        <p className="text-sm text-gray-500">Status updates for your clearance process</p>
                      </div>
                      <Switch
                        id="clearance_updates"
                        checked={notificationSettings.clearance_updates}
                        onCheckedChange={(checked) => 
                          setNotificationSettings(prev => ({ ...prev, clearance_updates: checked }))
                        }
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label htmlFor="payment_reminders">Payment Reminders</Label>
                        <p className="text-sm text-gray-500">Reminders for upcoming payment deadlines</p>
                      </div>
                      <Switch
                        id="payment_reminders"
                        checked={notificationSettings.payment_reminders}
                        onCheckedChange={(checked) => 
                          setNotificationSettings(prev => ({ ...prev, payment_reminders: checked }))
                        }
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="space-y-0.5">
                        <Label htmlFor="announcement_alerts">Announcement Alerts</Label>
                        <p className="text-sm text-gray-500">Important announcements from the university</p>
                      </div>
                      <Switch
                        id="announcement_alerts"
                        checked={notificationSettings.announcement_alerts}
                        onCheckedChange={(checked) => 
                          setNotificationSettings(prev => ({ ...prev, announcement_alerts: checked }))
                        }
                      />
                    </div>
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button type="submit" disabled={isSaving} className='bg-indigo-500 hover:bg-indigo-600'>
                    {isSaving ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="h-4 w-4 mr-2" />
                        Save Preferences
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
} 