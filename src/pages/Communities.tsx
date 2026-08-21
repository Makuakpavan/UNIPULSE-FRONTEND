import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Users, Plus, Lock, Globe, Search } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ContentLoader } from '@/components/ui/Spinner';
import api from '@/lib/api';
import type { Community } from '@/types';
import toast from 'react-hot-toast';

export function Communities() {
  const [communities, setCommunities] = useState<Community[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchCommunities();
  }, []);

  const fetchCommunities = async () => {
    setIsLoading(true);
    try {
      const res = await api.get('/communities');
      setCommunities(res.data.data.communities);
    } catch {
      toast.error('Failed to load communities');
    } finally {
      setIsLoading(false);
    }
  };

  const handleJoin = async (communityId: string) => {
    try {
      await api.post(`/communities/${communityId}/join`);
      toast.success('Joined community');
      fetchCommunities();
    } catch {
      toast.error('Failed to join');
    }
  };

  const filteredCommunities = communities.filter((c) =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-4xl mx-auto py-4">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Communities</h1>
        <Link to="/communities/create">
          <Button size="sm" className="flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Create
          </Button>
        </Link>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          type="text"
          placeholder="Search communities..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-primary-500"
        />
      </div>

      {isLoading ? (
        <ContentLoader type="card" count={4} />
      ) : filteredCommunities.length === 0 ? (
        <div className="text-center py-16">
          <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">No communities found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredCommunities.map((community) => (
            <motion.div
              key={community._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-2xl bg-primary-100 flex items-center justify-center flex-shrink-0">
                  {community.icon ? (
                    <img src={community.icon} alt="" className="w-10 h-10" />
                  ) : (
                    <Users className="w-7 h-7 text-primary-600" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-gray-900">{community.name}</h3>
                    {community.isPrivate ? (
                      <Lock className="w-3.5 h-3.5 text-gray-400" />
                    ) : (
                      <Globe className="w-3.5 h-3.5 text-gray-400" />
                    )}
                  </div>
                  <p className="text-sm text-gray-500 mt-1 line-clamp-2">{community.description}</p>
                  <div className="flex items-center gap-3 mt-3">
                    <Badge variant="default" className="text-xs">
                      {community.memberCount} members
                    </Badge>
                    {community.tags?.slice(0, 2).map((tag) => (
                      <span key={tag} className="text-xs text-primary-600 bg-primary-50 px-2 py-0.5 rounded-full">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-50">
                <div className="flex items-center gap-2">
                  <img
                    src={community.creator?.avatar || ''}
                    alt=""
                    className="w-5 h-5 rounded-full"
                  />
                  <span className="text-xs text-gray-500">
                    by {community.creator?.firstName}
                  </span>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleJoin(community._id)}
                >
                  Join
                </Button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
