import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import LearningCompletePage from "./pages/LearningCompletePage";
import Practice from "./pages/Practice";

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-neutral-950 font-sans antialiased">
        <Routes>
          <Route path="/" element={<Navigate to="/practice/1" replace />} />
          <Route path="/practice" element={<Navigate to="/practice/1" replace />} />
          <Route path="/practice/:id" element={<Practice />} />
          <Route path="/complete" element={<LearningCompletePage />} />
          <Route path="*" element={<Navigate to="/practice/1" replace />} />
        </Routes>
      </div>
    </Router>
  );
}