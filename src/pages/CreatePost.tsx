import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Image, Eye, EyeOff, Send, X } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/Button';
import { Textarea } from '@/components/ui/Textarea';
import { Avatar } from '@/components/ui/Avatar';
import { useAuthStore } from '@/lib/authStore';
import api from '@/lib/api';
import toast from 'react-hot-toast';

interface PostForm {
  content: string;
  visibility: 'public' | 'anonymous';
  tags: string;
}

export function CreatePost() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [images, setImages] = useState<File[]>([]);
  const { register, handleSubmit, watch } = useForm<PostForm>();

  const content = watch('content', '');

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setImages((prev) => [...prev, ...Array.from(e.target.files!)].slice(0, 5));
    }
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const onSubmit = async (data: PostForm) => {
    if (!data.content.trim()) {
      toast.error('Post content is required');
      return;
    }

    setIsLoading(true);
    try {
      const formData = new FormData();
      formData.append('content', data.content);
      formData.append('visibility', isAnonymous ? 'anonymous' : 'public');

      const tags = data.tags.split(',').map((t) => t.trim()).filter(Boolean);
      tags.forEach((tag) => formData.append('tags', tag));

      images.forEach((img) => formData.append('images', img));

      await api.post('/posts', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      toast.success(isAnonymous ? 'Post submitted for approval' : 'Post created!');
      navigate('/');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to create post');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-2xl mx-auto py-4"
    >
      <div className="bg-white rounded-2xl p-6 shadow-sm">
        <h1 className="text-xl font-bold text-gray-900 mb-4">Create Post</h1>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Author Info */}
          <div className="flex items-center gap-3">
            {isAnonymous ? (
              <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                <EyeOff className="w-5 h-5 text-gray-400" />
              </div>
            ) : (
              <Avatar
                src={user?.avatar}
                alt={`${user?.firstName} ${user?.lastName}`}
              />
            )}
            <div>
              <p className="font-semibold text-sm text-gray-900">
                {isAnonymous ? 'Anonymous' : `${user?.firstName} ${user?.lastName}`}
              </p>
              <p className="text-xs text-gray-400">@{user?.username}</p>
            </div>
          </div>

          {/* Content */}
          <Textarea
            placeholder="What's happening on campus?"
            rows={4}
            className="text-base"
            {...register('content')}
          />
          <p className="text-xs text-gray-400 text-right">{content.length}/2000</p>

          {/* Tags */}
          <input
            type="text"
            placeholder="Add tags separated by commas (e.g. campus, event, tech)"
            className="w-full px-4 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            {...register('tags')}
          />

          {/* Image Preview */}
          {images.length > 0 && (
            <div className="grid grid-cols-3 gap-2">
              {images.map((img, i) => (
                <div key={i} className="relative">
                  <img src={URL.createObjectURL(img)} alt="" className="w-full h-24 object-cover rounded-lg" />
                  <button
                    type="button"
                    onClick={() => removeImage(i)}
                    className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-between pt-4 border-t border-gray-100">
            <div className="flex items-center gap-3">
              <label className="cursor-pointer p-2 rounded-full hover:bg-gray-100 transition-colors">
                <Image className="w-5 h-5 text-primary-600" />
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  className="hidden"
                  onChange={handleImageSelect}
                />
              </label>

              <button
                type="button"
                onClick={() => setIsAnonymous(!isAnonymous)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                  isAnonymous
                    ? 'bg-gray-800 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {isAnonymous ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                {isAnonymous ? 'Anonymous' : 'Public'}
              </button>
            </div>

            <Button type="submit" isLoading={isLoading} className="flex items-center gap-2">
              <Send className="w-4 h-4" />
              Post
            </Button>
          </div>
        </form>
      </div>
    </motion.div>
  );
}
