'use client'

import { useAuth } from '@/lib/hooks/useAuth'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { User, Mail, Phone, MapPin, Calendar, GraduationCap, Hash } from 'lucide-react'

export default function StudentProfile() {
  const { profile, loading } = useAuth()

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-20 h-20 bg-gray-200 rounded-full"></div>
              <div className="flex-1">
                <div className="h-6 bg-gray-200 rounded w-48 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-32"></div>
              </div>
            </div>
            <div className="space-y-3">
              <div className="h-4 bg-gray-200 rounded w-full"></div>
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
              <div className="h-4 bg-gray-200 rounded w-2/3"></div>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!profile) {
    return (
      <Card>
        <CardContent className="p-6">
          <p className="text-center text-gray-500">No profile data available</p>
        </CardContent>
      </Card>
    )
  }

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(part => part[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Student Profile</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-start gap-6">
          {/* Avatar Section */}
          <div className="flex-shrink-0">
            <Avatar className="w-24 h-24">
              <AvatarImage src={profile.avatar_url || undefined} alt={profile.first_name + " " + profile.last_name} />
              <AvatarFallback className="text-2xl bg-indigo-100 text-indigo-700">
                {profile.first_name}
              </AvatarFallback>
            </Avatar>
          </div>

          {/* Profile Information */}
          <div className="flex-1 space-y-4">
            {/* Name and Role */}
            <div>
              <h3 className="text-2xl font-semibold text-gray-900">{profile.first_name + " " + profile.last_name}</h3>
              <Badge variant="secondary" className="mt-1">
                {profile.role.toUpperCase()}
              </Badge>
            </div>

            {/* Contact Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center gap-2 text-gray-600">
                <Mail className="w-4 h-4" />
                <span className="text-sm">{profile.email}</span>
              </div>
              
              {profile.phone_number && (
                <div className="flex items-center gap-2 text-gray-600">
                  <Phone className="w-4 h-4" />
                  <span className="text-sm">{profile.phone_number}</span>
                </div>
              )}
              
              {profile.matric_number && (
                <div className="flex items-center gap-2 text-gray-600">
                  <Hash className="w-4 h-4" />
                  <span className="text-sm">{profile.matric_number}</span>
                </div>
              )}
              
              {profile.department_id && (
                <div className="flex items-center gap-2 text-gray-600">
                  <GraduationCap className="w-4 h-4" />
                  <span className="text-sm">{profile.department_id}</span>
                </div>
              )}
            </div>

            {/* Additional Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t">
              {profile.level && (
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wider">Level</p>
                  <p className="text-sm font-medium">{profile.level} Level</p>
                </div>
              )}
              
              {profile.gender && (
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wider">Gender</p>
                  <p className="text-sm font-medium">{profile.gender}</p>
                </div>
              )}
              
              {profile.nationality && (
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wider">Nationality</p>
                  <p className="text-sm font-medium">{profile.nationality}</p>
                </div>
              )}
              
              {profile.state_of_origin && (
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wider">State of Origin</p>
                  <p className="text-sm font-medium">{profile.state_of_origin}</p>
                </div>
              )}
              
              {profile.marital_status && (
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wider">Marital Status</p>
                  <p className="text-sm font-medium">{profile.marital_status}</p>
                </div>
              )}
            </div>

            {/* Timestamps */}
            <div className="flex items-center gap-4 pt-4 text-xs text-gray-500">
              <div className="flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                <span>Joined {new Date(profile.created_at).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
} 