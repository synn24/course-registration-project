import { Loader2 } from 'lucide-react'

export default function AuthLoading() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
      <div className="flex flex-col items-center gap-4">
        <Loader2 className="h-16 w-16 text-indigo-600 animate-spin" />
        <h1 className="text-2xl font-semibold text-gray-800">Authenticating...</h1>
        <p className="text-gray-500">Please wait while we verify your credentials</p>
      </div>
    </div>
  )
} 