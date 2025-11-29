import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { supabase } from './config/supabase';
import { LanguageProvider } from './contexts/LanguageContext';
import { SettingsProvider } from './contexts/SettingsContext';
import { TenantProvider } from './contexts/TenantContext';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Schedules from './pages/Schedules';
import Clients from './pages/Clients';
import Services from './pages/Services';
import Barbers from './pages/Barbers';
import Financials from './pages/Financials';
import Reports from './pages/Reports';
import Settings from './pages/Settings';

function App() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check active session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-vintage-black flex items-center justify-center">
        <div className="text-vintage-gold text-2xl">Loading...</div>
      </div>
    );
  }

  return (
    <LanguageProvider>
      <SettingsProvider>
        <TenantProvider>
          <Router>
            <Routes>
              <Route
                path="/login"
                element={!session ? <Login /> : <Navigate to="/dashboard" />}
              />
              <Route
                path="/dashboard"
                element={session ? <Dashboard /> : <Navigate to="/login" />}
              />
              <Route
                path="/schedules"
                element={session ? <Schedules /> : <Navigate to="/login" />}
              />
              <Route
                path="/clients"
                element={session ? <Clients /> : <Navigate to="/login" />}
              />
              <Route
                path="/services"
                element={session ? <Services /> : <Navigate to="/login" />}
              />
              <Route
                path="/barbers"
                element={session ? <Barbers /> : <Navigate to="/login" />}
              />
              <Route
                path="/financials"
                element={session ? <Financials /> : <Navigate to="/login" />}
              />
              <Route
                path="/reports"
                element={session ? <Reports /> : <Navigate to="/login" />}
              />
              <Route
                path="/settings"
                element={session ? <Settings /> : <Navigate to="/login" />}
              />
              <Route path="/" element={<Navigate to="/dashboard" />} />
            </Routes>
          </Router>
        </TenantProvider>
      </SettingsProvider>
    </LanguageProvider>
  );
}

export default App;
