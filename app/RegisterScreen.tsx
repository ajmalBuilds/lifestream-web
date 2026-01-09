// RegisterScreen.tsx
"use client";
import React, { useState, useEffect } from 'react';
import { Heart, Loader2 } from 'lucide-react';
import type { RegisterScreenProps } from './constants/types';
import { useAuth } from './context/AuthContext';

export const RegisterScreen: React.FC<RegisterScreenProps> = ({ onSwitchToLogin }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    userType: 'donor',
    phone: '',
    bloodType: 'O+',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const { register, isAuthenticated } = useAuth();

  // Log component mount
  useEffect(() => {
    console.log('[RegisterScreen] Component mounted');
    return () => {
      console.log('[RegisterScreen] Component unmounted');
    };
  }, []);

  // Log authentication status changes
  useEffect(() => {
    console.log('[RegisterScreen] isAuthenticated:', isAuthenticated);
  }, [isAuthenticated]);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('[RegisterScreen] Registration form submitted');
    console.log('[RegisterScreen] Form data:', { ...formData, password: '***', confirmPassword: '***' });
    
    const { name, email, password, confirmPassword, phone } = formData;

    if (!name || !email || !password || !confirmPassword) {
      console.warn('[RegisterScreen] Missing required fields');
      setError('Please fill in all required fields');
      return;
    }

    if (password !== confirmPassword) {
      console.warn('[RegisterScreen] Passwords do not match');
      setError('Passwords do not match');
      return;
    }

    if (password.length < 6) {
      console.warn('[RegisterScreen] Password too short');
      setError('Password must be at least 6 characters');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      console.log('[RegisterScreen] Calling register function...');
      await register({
        name,
        email,
        password,
        userType: formData.userType,
        phone,
        bloodType: formData.bloodType,
        dateOfBirth: '2000-01-01',
        gender: 'other',
        location: { latitude: 17.3850, longitude: 78.4867 },
      });
      console.log('[RegisterScreen] Registration successful! User should be authenticated now.');
      console.log('[RegisterScreen] isAuthenticated after registration:', isAuthenticated);
      // The parent Dashboard component will automatically re-render when isAuthenticated becomes true
    } catch (err) {
      console.error('[RegisterScreen] Registration error:', err);
      const errorMessage = err instanceof Error ? err.message : 'Registration failed. Please try again.';
      console.error('[RegisterScreen] Error message:', errorMessage);
      setError(errorMessage);
    } finally {
      setIsLoading(false);
      console.log('[RegisterScreen] Registration attempt completed');
    }
  };

  const updateField = (field: string, value: string) => {
    console.log(`[RegisterScreen] Field updated: ${field}`);
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-red-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl p-8">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <Heart className="w-12 h-12 text-red-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Create Account</h1>
          <p className="text-gray-600">Join the LifeStream network</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
            <p className="text-sm">{error}</p>
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-4 max-h-96 overflow-y-auto px-2">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Organization Name *</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => updateField('name', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent text-black"
              placeholder="City General Hospital"
              disabled={isLoading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Email Address *</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => updateField('email', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent text-black"
              placeholder="admin@hospital.com"
              disabled={isLoading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number *</label>
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) => updateField('phone', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent text-black"
              placeholder="+91 1234567890"
              disabled={isLoading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Password *</label>
            <input
              type="password"
              value={formData.password}
              onChange={(e) => updateField('password', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent text-black"
              placeholder="Password"
              disabled={isLoading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Confirm Password *</label>
            <input
              type="password"
              value={formData.confirmPassword}
              onChange={(e) => updateField('confirmPassword', e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent text-black"
              placeholder="Password"
              disabled={isLoading}
            />
          </div>
        </form>

        <div className="mt-6 space-y-4">
          <button
            onClick={handleRegister}
            disabled={isLoading}
            className="w-full bg-red-600 text-white py-3 rounded-lg font-semibold hover:bg-red-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Creating Account...
              </>
            ) : (
              'Create Account'
            )}
          </button>

          <button
            onClick={() => {
              console.log('[RegisterScreen] Switching to login');
              onSwitchToLogin();
            }}
            disabled={isLoading}
            className="w-full border border-red-600 text-red-600 py-3 rounded-lg font-semibold hover:bg-red-50 transition"
          >
            Back to Sign In
          </button>
        </div>
      </div>
    </div>
  );
};