import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MessageCircle, Share2, MoreHorizontal, Clock, Shield } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { ContentLoader } from '@/components/ui/Spinner';
import { formatDate } from '@/lib/utils';
import api from '@/lib/api';
import type { Post } from '@/types';
import toast from 'react-hot-toast';

export function Feed() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async (pageNum = 1) => {
    try {
      const res = await api.get(`/posts/feed?page=${pageNum}&limit=20`);
      const newPosts = res.data.data.posts;
      if (pageNum === 1) {
        setPosts(newPosts);
      } else {
        setPosts((prev) => [...prev, ...newPosts]);
      }
      setHasMore(newPosts.length === 20);
      setIsLoading(false);
    } catch {
      toast.error('Failed to load feed');
      setIsLoading(false);
    }
  };

  const handleLike = async (postId: string) => {
    try {
      await api.post(`/posts/${postId}/like`);
      setPosts((prev) =>
        prev.map((p) =>
          p._id === postId
            ? { ...p, likes: p.likes.includes('me') ? p.likes.filter((l) => l !== 'me') : [...p.likes, 'me'] }
            : p
        )
      );
    } catch {
      toast.error('Failed to like post');
    }
  };

  const loadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchPosts(nextPage);
  };

  if (isLoading) {
    return <ContentLoader type="feed" count={3} />;
  }

  return (
    <div className="max-w-2xl mx-auto py-4">
      {/* Create Post Card */}
      <Link
        to="/create-post"
        className="block bg-white rounded-2xl p-4 mb-4 shadow-sm hover:shadow-md transition-shadow"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center">
            <span className="text-primary-600 font-semibold text-sm">+</span>
          </div>
          <p className="text-gray-400 text-sm">What's happening on campus?</p>
        </div>
        <div className="flex gap-2 mt-3">
          <Badge variant="primary">Public</Badge>
          <Badge variant="default">Anonymous</Badge>
        </div>
      </Link>

      {/* Posts */}
      <AnimatePresence>
        {posts.map((post) => (
          <motion.div
            key={post._id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-white rounded-2xl p-4 mb-4 shadow-sm"
          >
            {/* Header */}
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                {post.isAnonymous ? (
                  <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                    <Shield className="w-5 h-5 text-gray-400" />
                  </div>
                ) : (
                  <Avatar
                    src={post.author?.avatar}
                    alt={`${post.author?.firstName} ${post.author?.lastName}`}
                  />
                )}
                <div>
                  <p className="font-semibold text-gray-900 text-sm">
                    {post.isAnonymous ? 'Anonymous' : `${post.author?.firstName} ${post.author?.lastName}`}
                  </p>
                  <div className="flex items-center gap-1 text-xs text-gray-400">
                    <Clock className="w-3 h-3" />
                    {formatDate(post.createdAt)}
                      {post.isAnonymous && <Badge variant="warning" className="ml-2">Pending</Badge>}
                  </div>
                </div>
              </div>
              <button className="p-1 rounded-full hover:bg-gray-100">
                <MoreHorizontal className="w-4 h-4 text-gray-400" />
              </button>
            </div>

            {/* Content */}
            <p className="text-gray-800 text-sm leading-relaxed mb-3">{post.content}</p>

            {/* Images */}
            {post.images && post.images.length > 0 && (
              <div className="grid grid-cols-2 gap-2 mb-3 rounded-xl overflow-hidden">
                {post.images.map((img, i) => (
                  <img key={i} src={img} alt="" className="w-full h-48 object-cover" />
                ))}
              </div>
            )}

            {/* Tags */}
            {post.tags && post.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-3">
                {post.tags.map((tag) => (
                  <span key={tag} className="text-xs text-primary-600 bg-primary-50 px-2 py-1 rounded-full">
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            {/* Actions */}
            <div className="flex items-center gap-6 pt-3 border-t border-gray-50">
              <button
                onClick={() => handleLike(post._id)}
                className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-red-500 transition-colors"
              >
                <Heart className={`w-4 h-4 ${post.likes.length > 0 ? 'fill-red-500 text-red-500' : ''}`} />
                {post.likes.length}
              </button>
              <button className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-primary-600 transition-colors">
                <MessageCircle className="w-4 h-4" />
                {post.comments.length}
              </button>
              <button className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-primary-600 transition-colors">
                <Share2 className="w-4 h-4" />
                Share
              </button>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>

      {hasMore && (
        <div className="text-center py-4">
          <Button variant="outline" onClick={loadMore}>
            Load More
          </Button>
        </div>
      )}
    </div>
  );
}
