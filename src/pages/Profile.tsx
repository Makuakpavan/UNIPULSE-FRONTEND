import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { MapPin, BookOpen, GraduationCap, UserCheck, Edit, Shield } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { ContentLoader } from '@/components/ui/Spinner';
import { useAuthStore } from '@/lib/authStore';
import api from '@/lib/api';
import type { User, Post } from '@/types';
import { formatDate } from '@/lib/utils';
import toast from 'react-hot-toast';

export function Profile() {
  const { userId } = useParams();
  const { user: currentUser } = useAuthStore();
  const [profile, setProfile] = useState<User | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);
  const isOwnProfile = currentUser?.id === userId;

  useEffect(() => {
    fetchProfile();
  }, [userId]);

  const fetchProfile = async () => {
    setIsLoading(true);
    try {
      const [profileRes, postsRes] = await Promise.all([
        api.get(`/users/profile/${userId}`),
        api.get(`/posts/feed?author=${userId}&page=1&limit=10`),
      ]);
      setProfile(profileRes.data.data);
      setPosts(postsRes.data.data.posts || []);
    } catch {
      toast.error('Failed to load profile');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFollow = async () => {
    try {
      await api.post(`/users/follow/${userId}`);
      setIsFollowing(!isFollowing);
      toast.success(isFollowing ? 'Unfollowed' : 'Following');
    } catch {
      toast.error('Failed to follow user');
    }
  };

  if (isLoading) {
    return <ContentLoader type="profile" count={1} />;
  }

  if (!profile) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-2xl mx-auto py-4"
    >
      {/* Profile Header */}
      <div className="bg-white rounded-2xl p-6 shadow-sm">
        <div className="flex flex-col items-center text-center">
          <Avatar
            src={profile.avatar}
            alt={`${profile.firstName} ${profile.lastName}`}
            size="xl"
            className="mb-4"
          />
          <h1 className="text-2xl font-bold text-gray-900">
            {profile.firstName} {profile.lastName}
          </h1>
          <p className="text-gray-500">@{profile.username}</p>

          {profile.isVerifiedStudent && (
            <Badge variant="success" className="mt-2">
              <Shield className="w-3 h-3 mr-1" />
              Verified Student
            </Badge>
          )}

          {profile.bio && (
            <p className="text-gray-600 mt-3 max-w-md">{profile.bio}</p>
          )}

          <div className="flex items-center gap-6 mt-4 text-sm text-gray-500">
            {profile.department && (
              <div className="flex items-center gap-1">
                <BookOpen className="w-4 h-4" />
                {profile.department}
              </div>
            )}
            {profile.level && (
              <div className="flex items-center gap-1">
                <GraduationCap className="w-4 h-4" />
                {profile.level}
              </div>
            )}
            <div className="flex items-center gap-1">
              <MapPin className="w-4 h-4" />
              {profile.institution?.name}
            </div>
          </div>

          <div className="flex items-center gap-6 mt-4">
            <div className="text-center">
              <p className="text-xl font-bold text-gray-900">{profile.followersCount}</p>
              <p className="text-sm text-gray-500">Followers</p>
            </div>
            <div className="text-center">
              <p className="text-xl font-bold text-gray-900">{profile.followingCount}</p>
              <p className="text-sm text-gray-500">Following</p>
            </div>
            <div className="text-center">
              <p className="text-xl font-bold text-gray-900">{posts.length}</p>
              <p className="text-sm text-gray-500">Posts</p>
            </div>
          </div>

          <div className="flex gap-3 mt-5">
            {!isOwnProfile ? (
              <Button
                variant={isFollowing ? 'outline' : 'primary'}
                onClick={handleFollow}
                className="flex items-center gap-2"
              >
                <UserCheck className="w-4 h-4" />
                {isFollowing ? 'Following' : 'Follow'}
              </Button>
            ) : (
              <Button variant="outline" className="flex items-center gap-2">
                <Edit className="w-4 h-4" />
                Edit Profile
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Posts */}
      <div className="mt-4 space-y-4">
        <h2 className="text-lg font-bold text-gray-900 px-1">Posts</h2>
        {posts.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 text-center">
            <p className="text-gray-400">No posts yet</p>
          </div>
        ) : (
          posts.map((post) => (
            <div key={post._id} className="bg-white rounded-2xl p-4 shadow-sm">
              <p className="text-gray-800 text-sm">{post.content}</p>
              <p className="text-xs text-gray-400 mt-2">{formatDate(post.createdAt)}</p>
            </div>
          ))
        )}
      </div>
    </motion.div>
  );
}
