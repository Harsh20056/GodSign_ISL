import React from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import LearningPage from './pages/LearningPage';
import LearningCompletePage from './pages/LearningCompletePage';
import KioskIdlePage from './pages/KioskIdlePage';
import KioskInteractivePage from './pages/KioskInteractivePage';
import KioskSelectionPage from './pages/KioskSelectionPage';
import KioskFeedbackPage from './pages/KioskFeedbackPage';
import ReportsPage from './pages/ReportsPage';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// Simple reusable placeholder component to keep routes functional
function PlaceholderPage({ title, description, nextRoute, nextLabel }) {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-background text-on-background flex flex-col items-center justify-center p-6 text-center transition-colors duration-300">
      <div className="bg-surface-container-lowest p-8 rounded-xl border border-outline-variant shadow-md max-w-md w-full flex flex-col items-center gap-sm">
        <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center mb-sm">
          <span className="material-symbols-outlined text-[28px] select-none" data-icon="construction">construction</span>
        </div>
        <h2 className="font-headline-lg text-headline-lg font-bold text-navy">{title}</h2>
        <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed mb-md">
          {description || `This page is a placeholder for the upcoming ${title} interface.`}
        </p>
        <div className="flex flex-col gap-sm w-full">
          {nextRoute && (
            <button 
              onClick={() => navigate(nextRoute)}
              className="bg-primary text-on-primary px-lg py-sm rounded-xl font-label-md text-label-md hover:bg-primary-container hover:shadow-md transition-all w-full cursor-pointer font-semibold"
            >
              {nextLabel || "Proceed"}
            </button>
          )}
          <button 
            onClick={() => navigate('/')} 
            className="border-2 border-outline/50 text-on-surface px-lg py-sm rounded-xl font-label-md text-label-md hover:bg-surface-variant transition-all w-full cursor-pointer"
          >
            Back to Public Home
          </button>
        </div>
      </div>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Home / Landing Page */}
          <Route path="/" element={<LandingPage />} />

          {/* Real Login Route */}
          <Route path="/login" element={<LoginPage />} />

          {/* Protected Operator & Admin Routes */}
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute allowedRoles={['admin', 'operator']}>
                <DashboardPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/reports" 
            element={
              <ProtectedRoute allowedRoles={['admin', 'operator']}>
                <ReportsPage />
              </ProtectedRoute>
            } 
          />

          {/* Protected General/Citizen/Operator Routes */}
          <Route 
            path="/learning" 
            element={
              <ProtectedRoute allowedRoles={['admin', 'operator', 'citizen']}>
                <LearningPage />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/learning-complete" 
            element={
              <ProtectedRoute allowedRoles={['admin', 'operator', 'citizen']}>
                <LearningCompletePage />
              </ProtectedRoute>
            } 
          />

          {/* Kiosk Mode / Device flows - Public Interfaces */}
          <Route path="/kiosk-idle" element={<KioskIdlePage />} />
          <Route path="/kiosk-selection" element={<KioskSelectionPage />} />
          <Route path="/kiosk-interactive" element={<KioskInteractivePage />} />
          <Route path="/kiosk-feedback" element={<KioskFeedbackPage />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}


export default App;
