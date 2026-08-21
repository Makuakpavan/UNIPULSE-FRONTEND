import { Routes, Route } from 'react-router-dom';
import { useEffect, Suspense, lazy } from 'react';
import { useAuthStore } from '@/lib/authStore';
import { connectSocket, disconnectSocket } from '@/lib/socket';
import { Layout } from '@/components/layout/Layout';
import { ProtectedRoute } from '@/components/layout/ProtectedRoute';
import { BouncingDots } from '@/components/ui/Spinner';

const Login = lazy(() => import('@/pages/Login').then((m) => ({ default: m.Login })));
const Register = lazy(() => import('@/pages/Register').then((m) => ({ default: m.Register })));
const Feed = lazy(() => import('@/pages/Feed').then((m) => ({ default: m.Feed })));
const CreatePost = lazy(() => import('@/pages/CreatePost').then((m) => ({ default: m.CreatePost })));
const Events = lazy(() => import('@/pages/Events').then((m) => ({ default: m.Events })));
const Marketplace = lazy(() => import('@/pages/Marketplace').then((m) => ({ default: m.Marketplace })));
const Communities = lazy(() => import('@/pages/Communities').then((m) => ({ default: m.Communities })));
const Chat = lazy(() => import('@/pages/Chat').then((m) => ({ default: m.Chat })));
const Profile = lazy(() => import('@/pages/Profile').then((m) => ({ default: m.Profile })));
const Admin = lazy(() => import('@/pages/Admin').then((m) => ({ default: m.Admin })));
const Notifications = lazy(() => import('@/pages/Notifications').then((m) => ({ default: m.Notifications })));
const SearchPage = lazy(() => import('@/pages/Search').then((m) => ({ default: m.SearchPage })));


function App() {
  const { isAuthenticated } = useAuthStore();

  useEffect(() => {
    if (isAuthenticated) {
      connectSocket();
    }
    return () => {
      disconnectSocket();
    };
  }, [isAuthenticated]);

  const routeFallback = (
    <div className="min-h-screen flex items-center justify-center">
      <BouncingDots />
    </div>
  );

  return (
    <Suspense fallback={routeFallback}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          <Route path="/" element={<Feed />} />
          <Route path="/create-post" element={<CreatePost />} />
          <Route path="/events" element={<Events />} />
          <Route path="/marketplace" element={<Marketplace />} />
          <Route path="/communities" element={<Communities />} />
          <Route path="/chat" element={<Chat />} />
          <Route path="/profile/:userId" element={<Profile />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/search" element={<SearchPage />} />

          <Route
            path="/admin"
            element={
              <ProtectedRoute adminOnly>
                <Admin />
              </ProtectedRoute>
            }
          />
        </Route>
      </Routes>
    </Suspense>
  );
}

export default App;
