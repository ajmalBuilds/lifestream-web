// LoginScreen.tsx
"use client";
import React, { useState, useEffect } from 'react';
import { Heart, Mail, Lock, Loader2 } from 'lucide-react';
import type { LoginScreenProps } from './constants/types';
import { useAuth } from './context/AuthContext';

export const LoginScreen: React.FC<LoginScreenProps> = ({ onSwitchToRegister }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const { login, isAuthenticated } = useAuth();

  // Log component mount
  useEffect(() => {
    console.log('[LoginScreen] Component mounted');
    return () => {
      console.log('[LoginScreen] Component unmounted');
    };
  }, []);

  // Log authentication status changes
  useEffect(() => {
    console.log('[LoginScreen] isAuthenticated:', isAuthenticated);
  }, [isAuthenticated]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('[LoginScreen] Login form submitted');
    console.log('[LoginScreen] Email:', email);
    
    if (!email || !password) {
      console.warn('[LoginScreen] Missing email or password');
      setError('Please fill in all fields');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      console.log('[LoginScreen] Calling login function...');
      await login(email, password);
      console.log('[LoginScreen] Login successful! User should be authenticated now.');
      console.log('[LoginScreen] isAuthenticated after login:', isAuthenticated);
    } catch (err) {
      console.error('[LoginScreen] Login error:', err);
      const errorMessage = err instanceof Error ? err.message : 'Invalid email or password';
      console.error('[LoginScreen] Error message:', errorMessage);
      setError(errorMessage);
    } finally {
      setIsLoading(false);
      console.log('[LoginScreen] Login attempt completed');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-red-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <Heart className="w-12 h-12 text-red-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">LifeStream</h1>
          <p className="text-gray-600">Hospital & Blood Bank Dashboard</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
            <p className="text-sm">{error}</p>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                }}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:border-transparent text-black"
                placeholder="your@email.com"
                disabled={isLoading}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  console.log('[LoginScreen] Password changed');
                }}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:border-transparent text-black"
                placeholder="Password"
                disabled={isLoading}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-red-600 text-white py-3 rounded-lg font-semibold hover:bg-red-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Signing in...
              </>
            ) : (
              'Sign In'
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              console.log('[LoginScreen] Switching to register');
              onSwitchToRegister();
            }}
            disabled={isLoading}
            className="w-full border border-red-600 text-red-600 py-3 rounded-lg font-semibold hover:bg-red-50 transition"
          >
            Create New Account
          </button>

          <button type="button" className="w-full text-gray-600 text-sm hover:text-gray-900">
            Forgot Password?
          </button>
        </form>
      </div>
    </div>
  );
};