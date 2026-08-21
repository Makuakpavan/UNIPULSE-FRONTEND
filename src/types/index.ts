export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  username: string;
  avatar?: string;
  bio?: string;
  phone?: string;
  role: 'student' | 'verified_student' | 'institution_admin' | 'super_admin';
  institution: Institution;
  department?: string;
  level?: string;
  matricNumber?: string;
  profileVisibility: 'public' | 'institution_only' | 'private';
  isEmailVerified: boolean;
  isVerifiedStudent: boolean;
  twoFactorEnabled: boolean;
  followersCount: number;
  followingCount: number;
  createdAt: string;
}

export interface Institution {
  _id: string;
  name: string;
  slug: string;
  logo?: string;
  description?: string;
  location?: string;
  website?: string;
}

export interface Post {
  _id: string;
  author: User | null;
  institution: string;
  content: string;
  images?: string[];
  visibility: 'public' | 'anonymous';
  status: 'pending' | 'approved' | 'rejected';
  isAnonymous: boolean;
  likes: string[];
  comments: Comment[];
  tags?: string[];
  isPinned: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Comment {
  _id: string;
  author: User;
  content: string;
  isAnonymous: boolean;
  createdAt: string;
}

export interface Event {
  _id: string;
  title: string;
  description: string;
  institution: string;
  organizer: User;
  coverImage?: string;
  startDate: string;
  endDate?: string;
  location?: string;
  isOnline: boolean;
  meetingLink?: string;
  category?: string;
  attendees: string[];
  maxAttendees?: number;
  isApproved: boolean;
  createdAt: string;
}

export interface MarketplaceItem {
  _id: string;
  title: string;
  description: string;
  price: number;
  currency: string;
  images: string[];
  category: string;
  condition: string;
  institution: string;
  seller: User;
  status: 'active' | 'sold' | 'reserved' | 'expired';
  isPremium: boolean;
  views: number;
  createdAt: string;
}

export interface Community {
  _id: string;
  name: string;
  description: string;
  institution: string;
  coverImage?: string;
  icon?: string;
  creator: User;
  members: string[];
  moderators: string[];
  isPrivate: boolean;
  tags?: string[];
  memberCount: number;
  createdAt: string;
}

export interface Message {
  _id: string;
  sender: User | null;
  receiver: string;
  content: string;
  isAnonymous: boolean;
  isRead: boolean;
  createdAt: string;
}

export interface Conversation {
  partner: User;
  lastMessage: Message | null;
  unreadCount: number;
}

export interface Notification {
  _id: string;
  type: string;
  title: string;
  message: string;
  data?: any;
  isRead: boolean;
  createdAt: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
  requires2FA?: boolean;
  userId?: string;
}

export interface PaginatedResponse<T> {
  data: T;
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
