import React from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import LearningPage from './pages/LearningPage';
import LearningCompletePage from './pages/LearningCompletePage';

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
    <Router>
      <Routes>
        {/* Public Home / Landing Page */}
        <Route path="/" element={<LandingPage />} />

        {/* Real Login Route */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/learning" element={<LearningPage />} />
        <Route path="/learning-complete" element={<LearningCompletePage />} />
        <Route 
          path="/kiosk-idle" 
          element={
            <PlaceholderPage 
              title="Kiosk Idle Screen" 
              description="Attractor loop display for public touch screen terminals placed at government reception counters."
              nextRoute="/kiosk-selection"
              nextLabel="Tap Screen to Select Service"
            />
          } 
        />
        <Route 
          path="/kiosk-selection" 
          element={
            <PlaceholderPage 
              title="Kiosk Service Selection" 
              description="Bilingual interface allowing citizens to select their specific query type (e.g. Police complaint, hospital check-in)."
              nextRoute="/kiosk-interactive"
              nextLabel="Go to Interactive Assistance"
            />
          } 
        />
        <Route 
          path="/kiosk-interactive" 
          element={
            <PlaceholderPage 
              title="Kiosk Main Interactive Screen" 
              description="Live Indian Sign Language instructions video feedback panel to guide the citizen at the counter."
              nextRoute="/kiosk-feedback"
              nextLabel="Submit Feedback"
            />
          } 
        />
        <Route 
          path="/kiosk-feedback" 
          element={
            <PlaceholderPage 
              title="Feedback Kiosk" 
              description="Post-interaction satisfaction survey using universal smiley scale and sign language prompts."
              nextRoute="/kiosk-idle"
              nextLabel="Finish & Return to Idle"
            />
          } 
        />
        <Route 
          path="/reports" 
          element={
            <PlaceholderPage 
              title="Operator Reports & Certification" 
              description="Official transcripts, audit trails, and accessibility compliance certs generated for government units."
              nextRoute="/dashboard"
              nextLabel="Back to Dashboard"
            />
          } 
        />
      </Routes>
    </Router>
  );
}

export default App;
