import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import Layout from './components/Layout'
import Home from './pages/Home'
import NewSession from './pages/NewSession'
import Sessions from './pages/Sessions'
import SessionDetail from './pages/SessionDetail'
import Report from './pages/Report'
import Auth from './pages/Auth'
import Profile from './pages/Profile'
import SurvivorStories from './pages/SurvivorStories'
import Cooldown from './pages/Cooldown'
import { AuthProvider, useAuth } from './context/AuthContext'
import './index.css'

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-screen"><div className="spinner" /></div>;
  if (!user) return <Auth />;
  return children;
};

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <ToastContainer
          position="top-right"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          pauseOnHover
          theme="dark"
          toastStyle={{ background: '#1a2744', border: '1px solid #2d6a4f', color: '#d8f3dc' }}
        />
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="survivor-stories" element={<SurvivorStories />} />
            <Route path="survivor-stories/:id/report" element={<Report isPublicView={true} />} />
            <Route path="cooldown" element={<Cooldown />} />
            <Route path="auth" element={<Auth />} />
            <Route path="profile" element={
              <ProtectedRoute><Profile /></ProtectedRoute>
            } />
            <Route path="sessions" element={
              <ProtectedRoute><Sessions /></ProtectedRoute>
            } />
            <Route path="sessions/new" element={
              <ProtectedRoute><NewSession /></ProtectedRoute>
            } />
            <Route path="sessions/:id" element={
              <ProtectedRoute><SessionDetail /></ProtectedRoute>
            } />
            <Route path="sessions/:id/report" element={
              <ProtectedRoute><Report /></ProtectedRoute>
            } />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
