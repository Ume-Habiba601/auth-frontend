import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Aurora from './components/Aurora';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';

// Only logged-in users can open this page
function Private({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="splash"><span className="spinner" /></div>;
  return user ? children : <Navigate to="/login" replace />;
}

// Logged-in users are sent straight to the dashboard
function Guest({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="splash"><span className="spinner" /></div>;
  return user ? <Navigate to="/dashboard" replace /> : children;
}

export default function App() {
  return (
    <>
      <Aurora />
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/login" element={<Guest><Login /></Guest>} />
        <Route path="/register" element={<Guest><Register /></Guest>} />
        <Route path="/dashboard" element={<Private><Dashboard /></Private>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
