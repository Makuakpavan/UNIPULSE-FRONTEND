import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, Users, Plus, Clock } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ContentLoader } from '@/components/ui/Spinner';
import { formatDate } from '@/lib/utils';
import api from '@/lib/api';
import type { Event } from '@/types';
import toast from 'react-hot-toast';

export function Events() {
  const [events, setEvents] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchEvents();
  }, [filter]);

  const fetchEvents = async () => {
    setIsLoading(true);
    try {
      const params = filter !== 'all' ? `?category=${filter}` : '';
      const res = await api.get(`/events${params}`);
      setEvents(res.data.data.events);
    } catch {
      toast.error('Failed to load events');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAttend = async (eventId: string) => {
    try {
      await api.post(`/events/${eventId}/attend`);
      toast.success('Event attendance updated');
      fetchEvents();
    } catch {
      toast.error('Failed to update attendance');
    }
  };

  const categories = ['all', 'tech', 'sports', 'social', 'academic', 'career', 'arts'];

  return (
    <div className="max-w-4xl mx-auto py-4">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Campus Events</h1>
        <Link to="/events/create">
          <Button size="sm" className="flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Create Event
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <div className="flex gap-2 overflow-x-auto pb-4 mb-4 scrollbar-hide">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
              filter === cat
                ? 'bg-primary-600 text-white'
                : 'bg-white text-gray-600 hover:bg-gray-100'
            }`}
          >
            {cat.charAt(0).toUpperCase() + cat.slice(1)}
          </button>
        ))}
      </div>

      {isLoading ? (
        <ContentLoader type="feed" count={3} />
      ) : events.length === 0 ? (
        <div className="text-center py-16">
          <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">No events found</p>
          <Link to="/events/create" className="text-primary-600 font-medium mt-2 inline-block">
            Create the first event
          </Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {events.map((event) => (
            <motion.div
              key={event._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow"
            >
              {event.coverImage && (
                <img src={event.coverImage} alt={event.title} className="w-full h-48 object-cover" />
              )}
              <div className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-bold text-lg text-gray-900">{event.title}</h3>
                    <p className="text-sm text-gray-500 mt-1">{event.description}</p>
                  </div>
                  {event.category && (
                    <Badge variant="primary">{event.category}</Badge>
                  )}
                </div>

                <div className="flex flex-wrap gap-4 text-sm text-gray-500 mb-4">
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-4 h-4" />
                    {formatDate(event.startDate)}
                  </div>
                  {event.location && (
                    <div className="flex items-center gap-1.5">
                      <MapPin className="w-4 h-4" />
                      {event.location}
                    </div>
                  )}
                  <div className="flex items-center gap-1.5">
                    <Users className="w-4 h-4" />
                    {event.attendees?.length || 0} attending
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <img
                      src={event.organizer?.avatar || ''}
                      alt=""
                      className="w-6 h-6 rounded-full"
                    />
                    <span className="text-sm text-gray-600">
                      by {event.organizer?.firstName} {event.organizer?.lastName}
                    </span>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleAttend(event._id)}
                  >
                    {event.attendees?.includes('me') ? 'Leave' : 'Attend'}
                  </Button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
