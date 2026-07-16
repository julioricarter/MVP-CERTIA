import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import TechnicianSearch from './pages/TechnicianSearch';
import TechnicianProfile from './pages/TechnicianProfile';
import BookingForm from './pages/BookingForm';
import MyRequests from './pages/MyRequests';
import RateService from './pages/RateService';

function PrivateRoute({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
}

function AppRoutes() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route
        path="/login"
        element={user ? <Navigate to="/" replace /> : <Login />}
      />
      <Route path="/" element={<PrivateRoute><TechnicianSearch /></PrivateRoute>} />
      <Route path="/tecnico/:id" element={<PrivateRoute><TechnicianProfile /></PrivateRoute>} />
      <Route path="/reservar/:id" element={<PrivateRoute><BookingForm /></PrivateRoute>} />
      <Route path="/solicitudes" element={<PrivateRoute><MyRequests /></PrivateRoute>} />
      <Route path="/calificar/:id" element={<PrivateRoute><RateService /></PrivateRoute>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
