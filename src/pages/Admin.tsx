import { useState, useEffect } from 'react';
import { Users, FileText, Calendar, ShoppingBag, Shield, CheckCircle, Clock, BarChart3 } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/Button';
import { ContentLoader } from '@/components/ui/Spinner';
import api from '@/lib/api';
import toast from 'react-hot-toast';

interface DashboardStats {
  totalUsers: number;
  totalPosts: number;
  totalEvents: number;
  totalItems: number;
  pendingVerifications: number;
  pendingAnonymousPosts: number;
}

export function Admin() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [pendingPosts, setPendingPosts] = useState<any[]>([]);
  const [pendingVerifications, setPendingVerifications] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'posts' | 'verifications'>('overview');

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const [dashboardRes, postsRes, verificationsRes] = await Promise.all([
        api.get('/admin/dashboard'),
        api.get('/posts/pending'),
        api.get('/admin/verifications'),
      ]);
      setStats(dashboardRes.data.data.stats);
      setPendingPosts(postsRes.data.data.posts || []);
      setPendingVerifications(verificationsRes.data.data.users || []);
    } catch {
      toast.error('Failed to load admin dashboard');
    } finally {
      setIsLoading(false);
    }
  };

  const handleModeratePost = async (postId: string, status: 'approved' | 'rejected') => {
    try {
      await api.patch(`/posts/${postId}/moderate`, { status });
      toast.success(`Post ${status}`);
      fetchDashboard();
    } catch {
      toast.error('Failed to moderate post');
    }
  };

  const handleVerifyStudent = async (userId: string, status: 'approved' | 'rejected') => {
    try {
      await api.post(`/admin/verify/${userId}`, { status });
      toast.success(`Verification ${status}`);
      fetchDashboard();
    } catch {
      toast.error('Failed to verify student');
    }
  };

  if (isLoading) {
    return <ContentLoader type="card" count={6} />;
  }

  return (
    <div className="max-w-6xl mx-auto py-4">
      <div className="flex items-center gap-3 mb-6">
        <Shield className="w-8 h-8 text-primary-600" />
        <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { icon: Users, label: 'Users', value: stats?.totalUsers || 0, color: 'bg-blue-50 text-blue-600' },
          { icon: FileText, label: 'Posts', value: stats?.totalPosts || 0, color: 'bg-green-50 text-green-600' },
          { icon: Calendar, label: 'Events', value: stats?.totalEvents || 0, color: 'bg-purple-50 text-purple-600' },
          { icon: ShoppingBag, label: 'Items', value: stats?.totalItems || 0, color: 'bg-orange-50 text-orange-600' },
        ].map((stat) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl p-5 shadow-sm"
          >
            <div className={`w-10 h-10 rounded-xl ${stat.color} flex items-center justify-center mb-3`}>
              <stat.icon className="w-5 h-5" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            <p className="text-sm text-gray-500">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Pending Alerts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <button
          onClick={() => setActiveTab('posts')}
          className="bg-white rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow text-left"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Pending Anonymous Posts</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{stats?.pendingAnonymousPosts || 0}</p>
            </div>
            <div className="w-12 h-12 bg-yellow-50 rounded-xl flex items-center justify-center">
              <Clock className="w-6 h-6 text-yellow-600" />
            </div>
          </div>
        </button>

        <button
          onClick={() => setActiveTab('verifications')}
          className="bg-white rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow text-left"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Pending Verifications</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{stats?.pendingVerifications || 0}</p>
            </div>
            <div className="w-12 h-12 bg-primary-50 rounded-xl flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-primary-600" />
            </div>
          </div>
        </button>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <div className="flex border-b border-gray-100">
          {(['overview', 'posts', 'verifications'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-3 text-sm font-medium transition-colors ${
                activeTab === tab
                  ? 'text-primary-600 border-b-2 border-primary-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        <div className="p-4">
          {activeTab === 'overview' && (
            <div className="text-center py-8">
              <BarChart3 className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">Select a tab to manage pending items</p>
            </div>
          )}

          {activeTab === 'posts' && (
            <div className="space-y-3">
              {pendingPosts.length === 0 ? (
                <p className="text-center text-gray-400 py-8">No pending anonymous posts</p>
              ) : (
                pendingPosts.map((post) => (
                  <div key={post._id} className="border border-gray-100 rounded-xl p-4">
                    <p className="text-sm text-gray-800 mb-2">{post.content}</p>
                    <p className="text-xs text-gray-400 mb-3">
                      By {post.author?.firstName} {post.author?.lastName} • {new Date(post.createdAt).toLocaleString()}
                    </p>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => handleModeratePost(post._id, 'approved')}
                      >
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-red-600 border-red-200 hover:bg-red-50"
                        onClick={() => handleModeratePost(post._id, 'rejected')}
                      >
                        Reject
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'verifications' && (
            <div className="space-y-3">
              {pendingVerifications.length === 0 ? (
                <p className="text-center text-gray-400 py-8">No pending verifications</p>
              ) : (
                pendingVerifications.map((user) => (
                  <div key={user._id} className="border border-gray-100 rounded-xl p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center">
                        <span className="text-primary-600 font-semibold text-sm">
                          {user.firstName[0]}{user.lastName[0]}
                        </span>
                      </div>
                      <div>
                        <p className="font-semibold text-sm">{user.firstName} {user.lastName}</p>
                        <p className="text-xs text-gray-500">{user.email} • {user.institution?.name}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => handleVerifyStudent(user._id, 'approved')}
                      >
                        Verify
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-red-600"
                        onClick={() => handleVerifyStudent(user._id, 'rejected')}
                      >
                        Reject
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
