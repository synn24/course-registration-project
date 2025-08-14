'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { GraduationCap, Users, Shield, Eye, EyeOff, Loader2, AtSign, Lock } from 'lucide-react';
import { UserType } from './LoginPage';
import { supabase } from '@/lib/supabase/client';

interface LoginFormProps {
  userType: UserType
};

export default function LoginForm({ userType }: LoginFormProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false
  });

  const getUserTypeConfig = () => {
    switch (userType) {
      case 'student':
        return {
          icon: GraduationCap,
          title: 'Student Login',
          subtitle: 'Access your student account with a valid credentials.',
          primaryField: 'email',
          primaryLabel: 'Email Address',
          primaryPlaceholder: 'enter your email address'
        }
      case 'staff':
        return {
          icon: Users,
          title: 'Staff Login',
          subtitle: 'Access your staff account with valid credentials.',
          primaryField: 'email',
          primaryLabel: 'Email Address',
          primaryPlaceholder: 'enter your email address'
        }
      case 'admin':
      case 'hod':
        return {
          icon: Shield,
          title: userType === 'admin' ? 'Admin Login' : 'HOD Login',
          subtitle: userType === 'admin' 
            ? 'Access administrative panel with valid credentials.' 
            : 'Access department management with valid credentials.',
          primaryField: 'email',
          primaryLabel: 'Email Address',
          primaryPlaceholder: 'enter your email address'
        }
      default:
        return {
          icon: Users,
          title: 'Login',
          subtitle: 'Access your account with valid credentials.',
          primaryField: 'email',
          primaryLabel: 'Email Address',
          primaryPlaceholder: 'enter your email address'
        }
    }
  }

  const config = getUserTypeConfig();
  const IconComponent = config.icon;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const email = formData.email.trim();
      const password = formData.password;

      // Validate inputs
      if (!email) {
        setError('Email is required');
        setIsLoading(false);
        return;
      }

      if (!password) {
        setError('Password is required');
        setIsLoading(false);
        return;
      }

      // First try with mock credentials for demo (optional - remove in production)
      if (process.env.NODE_ENV === 'development') {
        // Demo credentials for development
        if (userType === 'student' && email === 'student@edu.ng' && password === 'password') {
          router.push('/student/dashboard');
          return;
        } else if (userType === 'hod' && email === 'hod@dept.edu' && password === 'password') {
          router.push('/hod/dashboard');
          return;
        } else if (userType === 'staff') {
          if (email === 'library@staff.edu' && password === 'password') {
            router.push('/staff/dashboard?dept=library');
            return;
          } else if (email === 'bursary@staff.edu' && password === 'password') {
            router.push('/staff/dashboard?dept=bursary');
            return;
          } else if (email === 'sport@staff.edu' && password === 'password') {
            router.push('/staff/dashboard?dept=sport');
            return;
          }
        }
      }

      // Use Supabase authentication
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (signInError) {
        console.error('Sign in error:', signInError);
        setError(signInError.message || 'Invalid credentials. Please try again.');
        return;
      }

      if (data?.user) {
        // Fetch user profile to determine role and redirect
        const { data: profileData, error: profileError } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', data.user.id)
          .single();

        if (profileError) {
          console.error('Profile fetch error:', profileError);
          setError('Error fetching user profile. Please try again.');
          return;
        }

        if (!profileData) {
          setError('User profile not found. Please contact support.');
          return;
        }

        // Check if the user role matches the selected login type
        const profileRole = profileData.role;
        
        // Validate that the user is logging in with the correct form
        if (userType === 'student' && profileRole !== 'student') {
          await supabase.auth.signOut();
          setError('This is a student login. Please use the appropriate login form.');
          return;
        } else if (userType === 'hod' && profileRole !== 'hod') {
          await supabase.auth.signOut();
          setError('This is a HOD login. Please use the appropriate login form.');
          return;
        } else if (userType === 'staff' && profileRole !== 'staff') {
          await supabase.auth.signOut();
          setError('This is a staff login. Please use the appropriate login form.');
          return;
        } else if (userType === 'admin' && profileRole !== 'admin') {
          await supabase.auth.signOut();
          setError('This is an admin login. Please use the appropriate login form.');
          return;
        }

        // Redirect based on role
        switch (profileRole) {
          case 'student':
            router.push('/student/dashboard');
            break;
          case 'hod':
            router.push('/hod/dashboard');
            break;
          case 'staff':
            const dept = profileData.department?.toLowerCase() || '';
            router.push(`/staff/dashboard?dept=${dept}`);
            break;
          case 'admin':
            router.push('/admin/dashboard');
            break;
          default:
            setError('Unknown user role. Please contact support.');
            await supabase.auth.signOut();
        }
      } else {
        setError('Login failed. Please try again.');
      }
    } catch (err) {
      console.error('Login error:', err);
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100"
      >
        {/* Header */}
        <div className="text-center mb-8">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.1, type: "spring", stiffness: 200 }}
            className="inline-flex items-center justify-center w-16 h-16 bg-indigo-100 rounded-full mb-4"
          >
            <IconComponent className="w-8 h-8 text-indigo-600" />
          </motion.div>
          
          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-2xl font-bold text-gray-900 mb-2"
          >
            {config.title}
          </motion.h1>
          
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-gray-600 text-sm"
          >
            {config.subtitle}
          </motion.p>
        </div>

        {/* Error Message */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 text-sm"
          >
            {error}
          </motion.div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Email Field */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="space-y-2"
          >
            <Label htmlFor="email" className="text-sm font-medium text-gray-700">
              {config.primaryLabel}
            </Label>
            <div className="relative">
              <Input
                id="email"
                type="email"
                placeholder={config.primaryPlaceholder}
                value={formData.email}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  email: e.target.value
                }))}
                className="pl-10 pr-4 py-2 text-sm border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                disabled={isLoading}
                required
              />
              {userType === 'student' ? (
                <GraduationCap className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              ) : (
                <AtSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              )}
            </div>
          </motion.div>

          {/* Password Field */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
            className="space-y-2"
          >
            <Label htmlFor="password" className="text-sm font-medium text-gray-700">
              Password
            </Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="enter your password"
                value={formData.password}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  password: e.target.value
                }))}
                className="pl-10 pr-10 py-2 text-sm border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                disabled={isLoading}
                required
              />
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                disabled={isLoading}
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </motion.div>

          {/* Remember Me & Forgot Password */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="flex items-center justify-between"
          >
            <div className="flex items-center space-x-2">
              <Checkbox
                id="remember"
                checked={formData.rememberMe}
                onCheckedChange={(checked) => setFormData(prev => ({
                  ...prev,
                  rememberMe: checked as boolean
                }))}
                disabled={isLoading}
              />
              <Label htmlFor="remember" className="text-sm text-gray-600">
                Remember me
              </Label>
            </div>
            
            <button
              type="button"
              className="text-sm text-indigo-600 hover:text-indigo-700 font-medium transition-colors"
              disabled={isLoading}
            >
              Forgot Password?
            </button>
          </motion.div>

          {/* Submit Button */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
          >
            <Button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-lg font-medium transition-colors duration-200 shadow-lg hover:shadow-xl"
              disabled={isLoading}
            >
              {isLoading ? (
                <div className="flex items-center justify-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Signing In...</span>
                </div>
              ) : (
                "Sign In"
              )}
            </Button>
          </motion.div>

          {/* Demo Credentials - Only show in development */}
          {process.env.NODE_ENV === 'development' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
              className="text-center text-xs text-gray-500 mt-4 p-3 bg-gray-50 rounded-lg"
            >
              <p className="font-medium mb-1">Demo Credentials:</p>
              {userType === 'student' && <p>student@edu.ng / password</p>}
              {userType === 'hod' && <p>hod@dept.edu / password</p>}
              {userType === 'staff' && (
                <>
                  <p>library@staff.edu / password</p>
                  <p>bursary@staff.edu / password</p>
                </>
              )}
              {userType === 'admin' && <p>admin@university.edu / password</p>}
            </motion.div>
          )}
        </form>
      </motion.div>
    </div>
  )
}