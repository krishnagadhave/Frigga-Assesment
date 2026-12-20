import { Navigate, Route, Routes } from 'react-router-dom';
import { Navbar } from './components/Navbar.jsx';
import { Footer } from './components/Footer.jsx';
import { LoadingState } from './components/StatusStates.jsx';
import { useAuth } from './context/AuthContext.jsx';
import { HomePage } from './pages/HomePage.jsx';
import { TrailsPage } from './pages/TrailsPage.jsx';
import { TrailDetailPage } from './pages/TrailDetailPage.jsx';
import { FeedPage } from './pages/FeedPage.jsx';
import { AlertsPage } from './pages/AlertsPage.jsx';
import { BookingsPage } from './pages/BookingsPage.jsx';
import { AuthPage } from './pages/AuthPage.jsx';

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="container section">
        <LoadingState message="Checking session..." />
      </div>
    );
  }
  return user ? children : <Navigate to="/auth" replace />;
}

export function App() {
  return (
    <div className="app-shell">
      <Navbar />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/trails" element={<TrailsPage />} />
          <Route path="/trails/:slug" element={<TrailDetailPage />} />
          <Route path="/feed" element={<FeedPage />} />
          <Route path="/alerts" element={<AlertsPage />} />
          <Route
            path="/bookings"
            element={
              <ProtectedRoute>
                <BookingsPage />
              </ProtectedRoute>
            }
          />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
