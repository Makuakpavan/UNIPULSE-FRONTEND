import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Plus, Tag, Eye, Filter } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ContentLoader } from '@/components/ui/Spinner';
import api from '@/lib/api';
import type { MarketplaceItem } from '@/types';
import toast from 'react-hot-toast';

const categories = ['all', 'electronics', 'books', 'fashion', 'furniture', 'services', 'others'];
const conditions = ['all', 'new', 'like_new', 'good', 'fair', 'poor'];

export function Marketplace() {
  const [items, setItems] = useState<MarketplaceItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [condition, setCondition] = useState('all');

  useEffect(() => {
    fetchItems();
  }, [category, condition]);

  const fetchItems = async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (category !== 'all') params.append('category', category);
      if (condition !== 'all') params.append('condition', condition);

      const res = await api.get(`/marketplace?${params}`);
      setItems(res.data.data.items);
    } catch {
      toast.error('Failed to load marketplace');
    } finally {
      setIsLoading(false);
    }
  };

  const filteredItems = items.filter((item) =>
    item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-5xl mx-auto py-4">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Campus Marketplace</h1>
        <Link to="/marketplace/create">
          <Button size="sm" className="flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Sell Item
          </Button>
        </Link>
      </div>

      {/* Search & Filters */}
      <div className="bg-white rounded-2xl p-4 mb-6 shadow-sm space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search items..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>

        <div className="flex gap-4 overflow-x-auto">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-400" />
            <span className="text-sm text-gray-500">Category:</span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              {categories.map((c) => (
                <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500">Condition:</span>
            <select
              value={condition}
              onChange={(e) => setCondition(e.target.value)}
              className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              {conditions.map((c) => (
                <option key={c} value={c}>{c.replace('_', ' ').charAt(0).toUpperCase() + c.replace('_', ' ').slice(1)}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {isLoading ? (
        <ContentLoader type="card" count={8} />
      ) : filteredItems.length === 0 ? (
        <div className="text-center py-16">
          <Tag className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">No items found</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredItems.map((item) => (
            <motion.div
              key={item._id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="relative">
                <img
                  src={item.images[0] || '/placeholder-item.jpg'}
                  alt={item.title}
                  className="w-full h-40 object-cover"
                />
                {item.isPremium && (
                  <Badge variant="warning" className="absolute top-2 right-2">Premium</Badge>
                )}
              </div>
              <div className="p-3">
                <h3 className="font-semibold text-sm text-gray-900 line-clamp-1">{item.title}</h3>
                <p className="text-lg font-bold text-primary-600 mt-1">
                  ₦{item.price.toLocaleString()}
                </p>
                <div className="flex items-center justify-between mt-2">
                  <Badge variant="default" className="text-xs">{item.condition}</Badge>
                  <div className="flex items-center gap-1 text-xs text-gray-400">
                    <Eye className="w-3 h-3" />
                    {item.views}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
