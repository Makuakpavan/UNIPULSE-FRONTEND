import { io } from 'socket.io-client';

const API_URL = (typeof (import.meta as any).env !== 'undefined' ? (import.meta as any).env.VITE_API_URL : undefined) || 'http://localhost:5000';
const baseUrl = API_URL.replace('/api', '');

let socket: ReturnType<typeof io> | null = null;

export const getSocket = () => {
  if (!socket) {
    const token = localStorage.getItem('accessToken');
    socket = io(baseUrl, {
      auth: { token },
      transports: ['websocket'],
      autoConnect: false,
    });
  }
  return socket;
};

export const connectSocket = () => {
  const s = getSocket();
  if (!s.connected) s.connect();
  return s;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

export const sendSocketMessage = (receiverId: string, content: string, isAnonymous = false) => {
  const s = getSocket();
  s.emit('send_message', { receiverId, content, isAnonymous });
};
