import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Listings from './pages/Listings';
import PropertyDetails from './pages/PropertyDetails';
import Plans from './pages/Plans';
import Dashboard from './pages/Dashboard';
import SubmitProperty from './pages/SubmitProperty';
import Contact from './pages/Contact';
import Login from './pages/Login';
import DemoShowcase from './pages/DemoShowcase';
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsOfService from './pages/TermsOfService';
import CookieSettings from './pages/CookieSettings';
import SupportCenter from './pages/SupportCenter';
import CompareProperties from './pages/CompareProperties';
import Services from './pages/Services';
import AdminGeocode from './pages/AdminGeocode';
import { AnimatePresence } from 'framer-motion';
import ProtectedRoute from './components/ProtectedRoute';

import { AuthProvider } from './context/AuthContext';

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Home />} />
        <Route path="/listings" element={<Listings />} />
        <Route path="/property/:id" element={<PropertyDetails />} />
        <Route path="/compare" element={<CompareProperties />} />
        <Route path="/plans" element={<Plans />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Login />} />
        <Route path="/demo/:tier" element={<DemoShowcase />} />
        <Route 
          path="/dashboard" 
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/submit" 
          element={
            <ProtectedRoute>
              <SubmitProperty />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/edit-property/:id" 
          element={
            <ProtectedRoute>
              <SubmitProperty />
            </ProtectedRoute>
          } 
        />
        <Route path="/contact" element={<Contact />} />
        <Route path="/services" element={<Services />} />
        <Route path="/privacy" element={<PrivacyPolicy />} />
        <Route path="/terms" element={<TermsOfService />} />
        <Route path="/cookies" element={<CookieSettings />} />
        <Route path="/support" element={<SupportCenter />} />
        <Route path="/admin/geocode" element={<AdminGeocode />} />
      </Routes>
    </AnimatePresence>
  );
}

import ScrollToTop from './components/ScrollToTop';
import LiveTicker from './components/LiveTicker';

const AppContent = () => {
  const location = useLocation();
  const isDemoPage = location.pathname.startsWith('/demo');
  const isPropertyPage = location.pathname.startsWith('/property/');
  const hideLayout = isDemoPage || isPropertyPage;

  return (
    <div className="app">
      {!hideLayout && <Navbar />}
      <AnimatedRoutes />
      {!hideLayout && <Footer />}
      {!hideLayout && <LiveTicker />}
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <ScrollToTop />
        <AppContent />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
