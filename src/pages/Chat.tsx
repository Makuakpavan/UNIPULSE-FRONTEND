import { useState, useEffect, useRef } from 'react';
import { Send, Search, ChevronLeft, MoreVertical, Phone, Video } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Avatar } from '@/components/ui/Avatar';
import { ContentLoader } from '@/components/ui/Spinner';
import { MessageCircle } from 'lucide-react';
import { useAuthStore } from '@/lib/authStore';
import api from '@/lib/api';
import { connectSocket, sendSocketMessage } from '@/lib/socket';
import type { Conversation, Message } from '@/types';
import { formatDate } from '@/lib/utils';
import toast from 'react-hot-toast';

export function Chat() {
  const { user } = useAuthStore();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeChat, setActiveChat] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchConversations();
    const socket = connectSocket();

    socket.on('new_message', (data: { message: Message }) => {
      setMessages((prev) => [...prev, data.message]);
      fetchConversations();
    });

    return () => {
      socket.off('new_message');
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchConversations = async () => {
    try {
      const res = await api.get('/chat/conversations');
      setConversations(res.data.data.conversations);
    } catch {
      toast.error('Failed to load conversations');
    } finally {
      setIsLoading(false);
    }
  };

  const loadMessages = async (userId: string) => {
    setActiveChat(userId);
    try {
      const res = await api.get(`/chat/${userId}`);
      setMessages(res.data.data.messages);
    } catch {
      toast.error('Failed to load messages');
    }
  };

  const handleSend = () => {
    if (!newMessage.trim() || !activeChat) return;

    sendSocketMessage(activeChat, newMessage);
    setMessages((prev) => [
      ...prev,
      {
        _id: Date.now().toString(),
        sender: user as any,
        receiver: activeChat,
        content: newMessage,
        isAnonymous: false,
        isRead: true,
        createdAt: new Date().toISOString(),
      },
    ]);
    setNewMessage('');
  };

  const activeConversation = conversations.find((c) => c.partner.id === activeChat);

  const filteredConversations = conversations.filter((c) =>
    c.partner.firstName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.partner.lastName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.partner.username.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-5xl mx-auto h-[calc(100vh-8rem)] bg-white rounded-2xl shadow-sm overflow-hidden">
      <div className="flex h-full">
        {/* Conversations List */}
        <div className={`w-full md:w-80 border-r border-gray-100 ${activeChat ? 'hidden md:block' : 'block'}`}>
          <div className="p-4 border-b border-gray-100">
            <h2 className="text-lg font-bold text-gray-900 mb-3">Messages</h2>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search conversations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>

          <div className="overflow-y-auto h-[calc(100%-5rem)]">
            {isLoading ? (
              <div className="p-4">
                <ContentLoader type="list" count={3} />
              </div>
            ) : filteredConversations.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-400 text-sm">No conversations yet</p>
              </div>
            ) : (
              filteredConversations.map((conv) => (
                <button
                  key={conv.partner.id}
                  onClick={() => loadMessages(conv.partner.id)}
                  className={`w-full flex items-center gap-3 p-4 hover:bg-gray-50 transition-colors border-b border-gray-50 ${
                    activeChat === conv.partner.id ? 'bg-primary-50' : ''
                  }`}
                >
                  <Avatar
                    src={conv.partner.avatar}
                    alt={`${conv.partner.firstName} ${conv.partner.lastName}`}
                  />
                  <div className="flex-1 text-left min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="font-semibold text-sm text-gray-900 truncate">
                        {conv.partner.firstName} {conv.partner.lastName}
                      </p>
                      {conv.unreadCount > 0 && (
                        <span className="w-5 h-5 bg-primary-600 text-white text-xs rounded-full flex items-center justify-center">
                          {conv.unreadCount}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-500 truncate mt-0.5">
                      {conv.lastMessage?.content || 'Start a conversation'}
                    </p>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Chat Area */}
        <div className={`flex-1 flex flex-col ${!activeChat ? 'hidden md:flex' : 'flex'}`}>
          {activeChat && activeConversation ? (
            <>
              {/* Header */}
              <div className="flex items-center justify-between p-4 border-b border-gray-100">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setActiveChat(null)}
                    className="md:hidden p-1 rounded-full hover:bg-gray-100"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <Avatar
                    src={activeConversation.partner.avatar}
                    alt={`${activeConversation.partner.firstName} ${activeConversation.partner.lastName}`}
                  />
                  <div>
                    <p className="font-semibold text-sm text-gray-900">
                      {activeConversation.partner.firstName} {activeConversation.partner.lastName}
                    </p>
                    <p className="text-xs text-gray-400">@{activeConversation.partner.username}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button className="p-2 rounded-full hover:bg-gray-100">
                    <Phone className="w-4 h-4 text-gray-500" />
                  </button>
                  <button className="p-2 rounded-full hover:bg-gray-100">
                    <Video className="w-4 h-4 text-gray-500" />
                  </button>
                  <button className="p-2 rounded-full hover:bg-gray-100">
                    <MoreVertical className="w-4 h-4 text-gray-500" />
                  </button>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                <AnimatePresence>
                  {messages.map((msg) => (
                    <motion.div
                      key={msg._id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`flex ${msg.sender?.id === user?.id ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[70%] px-4 py-2.5 rounded-2xl text-sm ${
                          msg.sender?.id === user?.id
                            ? 'bg-primary-600 text-white rounded-br-md'
                            : 'bg-gray-100 text-gray-800 rounded-bl-md'
                        }`}
                      >
                        <p>{msg.content}</p>
                        <p className={`text-[10px] mt-1 ${msg.sender?.id === user?.id ? 'text-primary-200' : 'text-gray-400'}`}>
                          {formatDate(msg.createdAt)}
                        </p>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div className="p-4 border-t border-gray-100">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                    placeholder="Type a message..."
                    className="flex-1 px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                  <button
                    onClick={handleSend}
                    className="p-3 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors"
                  >
                    <Send className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <MessageCircle className="w-16 h-16 text-gray-200 mx-auto mb-4" />
                <p className="text-gray-400">Select a conversation to start chatting</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
