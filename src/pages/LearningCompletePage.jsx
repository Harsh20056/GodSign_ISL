import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import confetti from "canvas-confetti";
import { getProgress } from "../utils/progress";

export default function LearningCompletePage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [userName, setUserName] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const certRef = useRef(null);

  const progress = getProgress();

  useEffect(() => {
    if (progress.isCourseComplete) {
      confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
    }
  }, [progress.isCourseComplete]);

  const handleDownloadPDF = async () => {
    if (!userName.trim()) {
      alert("Please enter your name for the certificate.");
      return;
    }

    setIsGenerating(true);
    const element = certRef.current;

    try {
      const canvas = await html2canvas(element, { scale: 2, useCORS: true });
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("landscape", "pt", "a4");
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();

      pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
      pdf.save(`${userName.replace(/\s+/g, "_")}_GodSign_ISL_Certificate.pdf`);
    } catch (error) {
      console.error("Error generating certificate PDF:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 py-12 px-4 flex flex-col items-center">
      <div className="max-w-2xl w-full text-center space-y-6">
        <h1 className="text-4xl font-extrabold text-indigo-400">Course Completion & Certification</h1>
        <p className="text-neutral-400">
          Completed {progress.completedCount} of {progress.totalLessons} Lessons ({progress.percentage}%)
        </p>

        {progress.isCourseComplete ? (
          <div className="bg-neutral-900 border border-neutral-800 p-6 rounded-2xl space-y-4">
            <input
              type="text"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              placeholder="Enter your full name"
              className="w-full px-4 py-3 rounded-xl bg-neutral-950 border border-neutral-800 text-white focus:outline-none focus:border-indigo-500"
            />
            <button
              onClick={handleDownloadPDF}
              disabled={isGenerating}
              className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 rounded-xl font-semibold text-white transition disabled:opacity-50"
            >
              {isGenerating ? "Generating PDF..." : "Download Certificate (PDF)"}
            </button>
          </div>
        ) : (
          <div className="bg-neutral-900 border border-neutral-800 p-6 rounded-2xl text-amber-400">
            Complete all lessons in Practice/Learning page to unlock your PDF Certificate.
          </div>
        )}

        <div className="flex gap-4 justify-center pt-4">
          <button 
            onClick={() => {
              if (user?.role === 'citizen') {
                navigate('/learning');
              } else {
                navigate('/dashboard');
              }
            }}
            className="px-6 py-2.5 bg-neutral-900 border border-neutral-800 text-neutral-300 hover:text-white rounded-xl font-semibold transition"
          >
            Back to {user?.role === 'citizen' ? 'Learning' : 'Dashboard'}
          </button>
          <button 
            onClick={() => navigate('/practice')}
            className="px-6 py-2.5 bg-indigo-600/10 text-indigo-400 hover:bg-indigo-600/20 rounded-xl font-semibold transition"
          >
            Practice More
          </button>
        </div>
      </div>

      {/* Hidden Certificate Canvas */}
      <div className="overflow-hidden h-0 w-0 absolute top-0 left-0">
        <div
          ref={certRef}
          className="w-[1123px] h-[794px] bg-white text-neutral-900 p-16 flex flex-col justify-between border-[20px] border-indigo-950"
          style={{ fontFamily: "'Inter', sans-serif" }}
        >
          <div className="text-center space-y-2">
            <span className="text-indigo-900 font-extrabold text-2xl tracking-widest uppercase block">GodSign ISL</span>
            <h2 className="text-5xl font-extrabold tracking-tight uppercase">Certificate of Completion</h2>
          </div>
          <div className="text-center space-y-6 my-auto">
            <p className="text-xl text-neutral-600">This certificate is proudly awarded to</p>
            <h3 className="text-5xl font-black text-indigo-950 border-b-2 border-neutral-300 inline-block pb-2 px-12">
              {userName || "Learner Name"}
            </h3>
            <p className="text-lg text-neutral-700 max-w-2xl mx-auto">
              For successfully completing the Indian Sign Language (ISL) Interactive Learning Program on GodSign ISL.
            </p>
          </div>
          <div className="flex justify-between items-end mb-6 px-8">
            <div>
              <p className="font-semibold text-neutral-800">{new Date().toLocaleDateString()}</p>
              <p className="text-xs text-neutral-500 uppercase">Date Issued</p>
            </div>
            <div>
              <span className="font-serif italic text-2xl text-indigo-900 font-bold block">GodSign Team</span>
              <p className="text-xs text-neutral-500 uppercase">Authorized Signature</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}