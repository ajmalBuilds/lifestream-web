"use client";
import React, { useState, useEffect } from 'react';
import { Bell, Activity, Droplet, Users, MapPin, Calendar, Clock, Filter, Search, Menu, X, LogOut, Settings, Heart, TrendingUp, AlertCircle, CheckCircle, XCircle, Plus, Send, Phone, Mail, Eye, Download, Loader2, Lock, Navigation, Target, RefreshCw } from 'lucide-react';
import { api } from './services/api';
import {
  BloodRequest,
  InventoryItem,
  Analytics,
  RequestFilters
} from './constants/types';
import { useAuthStore } from './store/authStore';
import { LoginScreen } from './LoginScreen';
import { RegisterScreen } from './RegisterScreen';

// page.tsx - Update your main page file
import { AuthProvider } from './context/AuthContext';

// Main app component that wraps everything with AuthProvider
export default function Page() {
  return (
    <AuthProvider>
      <Dashboard />
    </AuthProvider>
  );
}

// Main Dashboard Component
const Dashboard: React.FC = () => {
  const { user, logout, isAuthenticated, isLoading: authLoading } = useAuthStore();
  const [activeTab, setActiveTab] = useState<'overview' | 'requests' | 'inventory' | 'donors' | 'analytics'>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [requests, setRequests] = useState<BloodRequest[]>([]);
  const [activeRequests, setActiveRequests] = useState<BloodRequest[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [selectedRequest, setSelectedRequest] = useState<BloodRequest | null>(null);
  const [filters, setFilters] = useState<RequestFilters>({ bloodType: '', urgency: '', limit: 20, offset: 0 });
  const [showNewRequestModal, setShowNewRequestModal] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [showAuthScreen, setShowAuthScreen] = useState<'login' | 'register'>('login');

  useEffect(() => {
    console.log('[Dashboard] Auth state changed:', {
      isAuthenticated,
      authLoading,
      userEmail: user?.email || 'null'
    });
  }, [isAuthenticated, authLoading, user]);

    useEffect(() => {
    if (isAuthenticated) {
      loadData();
    }
  }, [activeTab, filters, isAuthenticated]);

  const loadData = async () => {
    setIsLoadingData(true);
    try {
      if (activeTab === 'overview' || activeTab === 'requests') {
        const res = await api.getActiveRequests(filters);
        const res2= await api.getUserRequestHistory();
        if (res.status === 'success') {
          setActiveRequests(res.data?.requests || []);
        }
        if (res2.status === 'success') {
          setRequests(res2.data?.requests || []);
        }
      }

      if (activeTab === 'overview' || activeTab === 'inventory') {
        const inv = await api.getInventory();
        if (inv.status === 'success') {
          setInventory(inv.data?.inventory || []);
        }
      }

      if (activeTab === 'overview') {
        const stats = await api.getAnalytics();
        if (stats.status === 'success' && stats.data) {
          setAnalytics(stats.data);
        }
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setIsLoadingData(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-red-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

if (!isAuthenticated) {
    console.log('[Dashboard] Not authenticated, showing:', showAuthScreen);
    return showAuthScreen === 'login' ? (
      <LoginScreen onSwitchToRegister={() => setShowAuthScreen('register')} />
    ) : (
      <RegisterScreen onSwitchToLogin={() => setShowAuthScreen('login')} />
    );
  };

  interface StatCardProps {
    title: string;
    value: number | string;
    icon: React.ComponentType<{ className?: string }>;
    trend?: string;
    color?: 'blue' | 'orange' | 'green' | 'purple';
  }

  const StatCard: React.FC<StatCardProps> = ({ title, value, icon: Icon, trend, color = 'blue' }) => (
    <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow">
      <div className="flex items-center justify-between mb-4">
        <div
          className={`p-3 rounded-lg ${
            color === 'blue'
              ? 'bg-blue-100'
              : color === 'orange'
              ? 'bg-orange-100'
              : color === 'green'
              ? 'bg-green-100'
              : color === 'purple'
              ? 'bg-purple-100'
              : 'bg-blue-100'
          }`}
        >
          <Icon
            className={`w-6 h-6 ${
              color === 'blue'
                ? 'text-blue-600'
                : color === 'orange'
                ? 'text-orange-600'
                : color === 'green'
                ? 'text-green-600'
                : color === 'purple'
                ? 'text-purple-600'
                : 'text-blue-600'
            }`}
          />
        </div>
        {trend && (
          <div className="flex items-center text-sm text-green-600">
            <TrendingUp className="w-4 h-4 mr-1" />
            {trend}
          </div>
        )}
      </div>
      <h3 className=" text-sm font-medium text-black">{title}</h3>
      <p className="text-3xl font-bold mt-2 text-gray-800">{value}</p>
    </div>
  );

  const Sidebar: React.FC = () => (
    <div
      className={`${
        sidebarOpen ? 'w-64' : 'w-20'
      } bg-gradient-to-b from-red-600 to-red-700 text-white transition-all duration-300 flex flex-col h-screen fixed left-0 top-0`}
    >
      <div className="p-6 flex items-center justify-between">
        {sidebarOpen && (
          <div className="flex items-center space-x-2">
            <Heart className="w-8 h-8" />
            <h1 className="text-xl font-bold">LifeStream</h1>
          </div>
        )}
        <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 hover:bg-red-500 rounded transition">
          {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      <nav className="flex-1 px-4 space-y-2 overflow-y-auto">
        {[
          { id: 'overview' as const, label: 'Overview', icon: Activity },
          { id: 'requests' as const, label: 'Blood Requests', icon: Bell },
          { id: 'inventory' as const, label: 'Inventory', icon: Droplet },
          { id: 'donors' as const, label: 'Donors', icon: Users },
          { id: 'analytics' as const, label: 'Analytics', icon: TrendingUp },
        ].map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition ${
              activeTab === item.id ? 'bg-red-800 shadow-lg' : 'hover:bg-red-500'
            }`}
          >
            <item.icon className="w-5 h-5 flex-shrink-0" />
            {sidebarOpen && <span className="truncate">{item.label}</span>}
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-red-500">
        <button
          onClick={logout}
          className="w-full flex items-center space-x-3 px-4 py-3 hover:bg-red-500 rounded-lg transition"
        >
          <LogOut className="w-5 h-5 flex-shrink-0" />
          {sidebarOpen && <span>Logout</span>}
        </button>
      </div>
    </div>
  );

  // const OverviewTab: React.FC = () => (
  //   <div className="space-y-6">
  //     <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
  //       <StatCard title="Total Requests" value={analytics?.totalRequests || 0} icon={Bell} trend="+12%" color="blue" />
  //       <StatCard title="Active Requests" value={analytics?.activeRequests || 0} icon={Activity} color="orange" />
  //       <StatCard
  //         title="Fulfilled Requests"
  //         value={analytics?.fulfilledRequests || 0}
  //         icon={CheckCircle}
  //         trend="+8%"
  //         color="green"
  //       />
  //       <StatCard title="Total Donors" value={analytics?.totalDonors || 0} icon={Users} trend="+15%" color="purple" />
  //     </div>

  //     <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

  const OverviewTab = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Requests" value={requests.length || 0} icon={Bell} trend="+12%" color="blue" />
        <StatCard title="Active Requests" value={requests.length || 0} icon={Activity} color="orange" />
        <StatCard title="Fulfilled Requests" value={requests.filter(r => r.status === 'fulfilled').length || 0} icon={CheckCircle} trend="+8%" color="green" />
        <StatCard title="Total Donors" value={analytics?.totalDonors || 0} icon={Users} trend="+15%" color="purple" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow">
          <h3 className="text-lg font-bold mb-4 flex items-center text-black">
            <AlertCircle className="w-5 h-5 mr-2 text-red-600" />
            Critical Inventory Levels
          </h3>
          <div className="space-y-3">
            {inventory.filter(i => i.status === 'critical' || i.status === 'low').slice(0, 4).map((item, idx) => (
              <div key={idx} className="flex items-center justify-between p-3 bg-red-50 rounded-lg hover:bg-red-100 transition-colors">
                <div className="flex items-center space-x-3">
                  <Droplet className="w-5 h-5 text-red-600" />
                  <div>
                    <span className="font-semibold block text-black">{item.bloodType}</span>
                    <span className="text-xs text-gray-800">Expires: {item.expiryDate}</span>
                  </div>
                </div>
                <span className="text-red-600 font-bold ">{item.units} units</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6 hover:shadow-lg transition-shadow">
          <h3 className="text-lg font-bold mb-4 flex items-center text-black">
            <Clock className="w-5 h-5 mr-2 text-orange-600" />
            Recent Requests
          </h3>
          <div className="space-y-3">
            {activeRequests.slice(0, 5).map((req, idx) => (
              <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer transition-colors" onClick={() => setSelectedRequest(req)}>
                <div>
                  <p className="font-semibold text-black">{req.patient_name}</p>
                  <p className="text-sm text-gray-800">{req.blood_type} - {req.units_needed} units</p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  req.urgency === 'critical' ? 'bg-red-100 text-red-600' :
                  req.urgency === 'high' ? 'bg-orange-100 text-orange-600' :
                  'bg-yellow-100 text-yellow-600'
                }`}>
                  {req.urgency}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const RequestsTab = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-black">Blood Requests</h2>
          <button onClick={() => setShowNewRequestModal(true)} className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 flex items-center space-x-2 transition">
            <Plus className="w-5 h-5" />
            <span className='text-black'>New Request</span>
          </button>
        </div>

        <div className="flex flex-col md:flex-row items-center space-y-4 md:space-y-0 md:space-x-4 mb-6">
          <div className="flex-1 w-full relative">
            <Search className="w-5 h-5 absolute left-3 top-3 text-gray-800" />
            <input type="text" placeholder="Search requests..." className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-500 focus:outline-none text-black" />
          </div>
          <select value={filters.bloodType} onChange={(e) => setFilters({...filters, bloodType: e.target.value})} className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-500 focus:outline-none  text-black placeholder:text-black">
            <option value="">All Blood Types</option>
            {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(type => <option key={type} value={type}>{type}</option>)}
          </select>
          <select value={filters.urgency} onChange={(e) => setFilters({...filters, urgency: e.target.value})} className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-500 focus:outline-none text-black">
            <option value="">All Urgency</option>
            {['critical', 'high', 'medium', 'low'].map(urgency => <option key={urgency} value={urgency}>{urgency.charAt(0).toUpperCase() + urgency.slice(1)}</option>)}
          </select>
          <button onClick={loadData} className="p-2 border rounded-lg hover:bg-gray-50">
            <RefreshCw className={`w-5 h-5 ${isLoadingData ? 'animate-spin' : ''}`} />
          </button>
        </div>

        {isLoadingData ? (
          <div className="text-center py-12">
            <Loader2 className="w-8 h-8 mx-auto animate-spin text-red-600" />
            <p className="text-gray-800 mt-4">Loading requests...</p>
          </div>
        ) : activeRequests.length === 0 ? (
          <p className="text-black text-center py-12">No requests found.</p>
        ) : (
          <div className="space-y-4">
            {activeRequests.map((req, idx) => (
              <div key={idx} className="p-4 bg-white rounded-lg shadow hover:shadow-lg transition-shadow cursor-pointer" onClick={() => setSelectedRequest(req)}>
                <div className="flex items-center justify-between"></div>
                  <div>
                    <h3 className="font-bold text-lg text-black">{req.patient_name}</h3>
                  </div>
                  <p className="text-gray-800">{req.blood_type} - {req.units_needed} units</p>
                  <p className="text-sm text-gray-900">Requested on: {new Date(req.request_date).toLocaleDateString()}</p>
                <div className="mt-2 flex items-center justify-between">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    req.urgency === 'critical' ? 'bg-red-100 text-red-600' :
                    req.urgency === 'high' ? 'bg-orange-100 text-orange-600' :
                    'bg-yellow-100 text-yellow-600'
                  }`}>
                    {req.urgency}
                  </span>
                  <span className="text-sm text-gray-800">Status: {req.status}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex flex- flex-row">
      <Sidebar />
      <div className={`flex-1 ${sidebarOpen ? 'ml-64' : 'ml-20'} p-8 transition-all duration-300 bg-gray-100 min-h-screen`}>
        {activeTab === 'overview' && <OverviewTab />}
        {activeTab === 'requests' && <RequestsTab />}
        {/* InventoryTab */}
      </div>
    </div>
  );
};

// export default Dashboard;
            