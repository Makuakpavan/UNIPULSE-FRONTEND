import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Users, FileText, Calendar, ShoppingBag, MessageCircle, Filter } from 'lucide-react';
import { motion } from 'framer-motion';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import api from '@/lib/api';
import { ContentLoader } from '@/components/ui/Spinner';
import { formatDate } from '@/lib/utils';
import toast from 'react-hot-toast';

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [activeFilter, setActiveFilter] = useState('all');
  const [results, setResults] = useState<any>({});
  const [isLoading, setIsLoading] = useState(false);

  const filters = [
    { key: 'all', label: 'All', icon: Filter },
    { key: 'users', label: 'People', icon: Users },
    { key: 'posts', label: 'Posts', icon: FileText },
    { key: 'events', label: 'Events', icon: Calendar },
    { key: 'communities', label: 'Communities', icon: MessageCircle },
    { key: 'marketplace', label: 'Marketplace', icon: ShoppingBag },
  ];

  useEffect(() => {
    if (query) {
      performSearch();
    }
  }, [query, activeFilter]);

  const performSearch = async () => {
    if (!query.trim()) return;
    setIsLoading(true);
    try {
      const res = await api.get(`/search?q=${encodeURIComponent(query)}&type=${activeFilter}`);
      setResults(res.data.data);
    } catch {
      toast.error('Search failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchParams({ q: query });
    performSearch();
  };

  const renderResults = () => {
    if (isLoading) {
      return <ContentLoader type="list" count={3} />;
    }

    const hasResults = Object.values(results).some((r: any) => r?.data?.length > 0);
    if (!hasResults && query) {
      return (
        <div className="text-center py-16">
          <Search className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">No results found for "{query}"</p>
        </div>
      );
    }

    return (
      <div className="space-y-6">
        {results.users?.data?.length > 0 && (
          <section>
            <h2 className="text-lg font-bold text-gray-900 mb-3">People</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {results.users.data.map((user: any) => (
                <motion.div
                  key={user._id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="bg-white rounded-2xl p-4 shadow-sm flex items-center gap-3"
                >
                  <Avatar src={user.avatar} alt={`${user.firstName} ${user.lastName}`} />
                  <div>
                    <p className="font-semibold text-sm">{user.firstName} {user.lastName}</p>
                    <p className="text-xs text-gray-500">@{user.username}</p>
                    {user.department && <p className="text-xs text-gray-400">{user.department}</p>}
                  </div>
                </motion.div>
              ))}
            </div>
          </section>
        )}

        {results.posts?.data?.length > 0 && (
          <section>
            <h2 className="text-lg font-bold text-gray-900 mb-3">Posts</h2>
            <div className="space-y-3">
              {results.posts.data.map((post: any) => (
                <motion.div
                  key={post._id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="bg-white rounded-2xl p-4 shadow-sm"
                >
                  <p className="text-sm text-gray-800">{post.content}</p>
                  <p className="text-xs text-gray-400 mt-2">{formatDate(post.createdAt)}</p>
                </motion.div>
              ))}
            </div>
          </section>
        )}

        {results.events?.data?.length > 0 && (
          <section>
            <h2 className="text-lg font-bold text-gray-900 mb-3">Events</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {results.events.data.map((event: any) => (
                <motion.div
                  key={event._id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="bg-white rounded-2xl p-4 shadow-sm"
                >
                  <h3 className="font-semibold text-sm">{event.title}</h3>
                  <p className="text-xs text-gray-500 mt-1">{formatDate(event.startDate)}</p>
                  {event.category && <Badge variant="primary" className="mt-2">{event.category}</Badge>}
                </motion.div>
              ))}
            </div>
          </section>
        )}

        {results.marketplace?.data?.length > 0 && (
          <section>
            <h2 className="text-lg font-bold text-gray-900 mb-3">Marketplace</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {results.marketplace.data.map((item: any) => (
                <motion.div
                  key={item._id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="bg-white rounded-2xl p-3 shadow-sm"
                >
                  <img src={item.images[0]} alt="" className="w-full h-32 object-cover rounded-xl mb-2" />
                  <p className="font-semibold text-sm line-clamp-1">{item.title}</p>
                  <p className="text-primary-600 font-bold">₦{item.price.toLocaleString()}</p>
                </motion.div>
              ))}
            </div>
          </section>
        )}
      </div>
    );
  };

  return (
    <div className="max-w-4xl mx-auto py-4">
      <form onSubmit={handleSearch} className="mb-6">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search campus..."
            className="w-full pl-12 pr-4 py-4 rounded-2xl border border-gray-200 bg-white text-lg focus:outline-none focus:ring-2 focus:ring-primary-500 shadow-sm"
          />
        </div>
      </form>

      {/* Filter Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-4 mb-4 scrollbar-hide">
        {filters.map((f) => (
          <button
            key={f.key}
            onClick={() => setActiveFilter(f.key)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
              activeFilter === f.key
                ? 'bg-primary-600 text-white'
                : 'bg-white text-gray-600 hover:bg-gray-100'
            }`}
          >
            <f.icon className="w-4 h-4" />
            {f.label}
          </button>
        ))}
      </div>

      {renderResults()}
    </div>
  );
}
