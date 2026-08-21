import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const translations = {
  en: {
    title: "Module Complete | GodSign ISL Accessibility Initiative",
    congratsTitle: "Module Complete!",
    congratsDesc: "Excellent work. You've successfully completed this section of the ISL Accessibility Learning Module.",
    rewardXpTitle: "Experience Gained",
    rewardXpValue: "XP earned: +30",
    rewardStreakTitle: "Commitment",
    rewardStreakValue: "Streak extended to 13 days",
    certTitle: "Department Certification",
    certDesc: "Your progress towards institutional certification.",
    certLevel: "Your Dept: 62% → Bronze",
    btnDashboard: "Continue to Dashboard",
    btnNextLesson: "Next Lesson",
    langToggle: "EN | हिं"
  },
  hi: {
    title: "मॉड्यूल पूर्ण | गॉडसाइन आईएसएल सुगमता पहल",
    congratsTitle: "मॉड्यूल पूर्ण हुआ!",
    congratsDesc: "उत्कृष्ट कार्य। आपने आईएसएल सुगमता शिक्षण मॉड्यूल के इस भाग को सफलतापूर्वक पूरा कर लिया है।",
    rewardXpTitle: "प्राप्त अनुभव",
    rewardXpValue: "एक्सपी अर्जित: +30",
    rewardStreakTitle: "प्रतिबद्धता",
    rewardStreakValue: "निरंतरता बढ़कर 13 दिन हुई",
    certTitle: "विभाग प्रमाणन",
    certDesc: "संस्थागत प्रमाणन की दिशा में आपकी प्रगति।",
    certLevel: "आपका विभाग: 62% → ब्रोंज",
    btnDashboard: "डैशबोर्ड पर वापस जाएं",
    btnNextLesson: "अगला पाठ",
    langToggle: "हिं | EN"
  }
};

export default function LearningCompletePage() {
  const { user } = useAuth();
  const [lang, setLang] = useState('en');
  const navigate = useNavigate();
  
  const t = translations[lang];

  const toggleLanguage = () => {
    setLang(prev => prev === 'en' ? 'hi' : 'en');
  };

  return (
    <div className="font-body-md text-body-md text-on-background min-h-screen flex flex-col justify-center items-center py-xl px-md md:px-lg relative overflow-hidden bg-[#EAF3FC] transition-colors duration-300">
      
      {/* Decorative background elements */}
      <div className="absolute inset-0 pointer-events-none opacity-20 z-0">
        <svg className="absolute w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern height="40" id="dotPattern" patternUnits="userSpaceOnUse" width="40" x="0" y="0">
              <circle cx="2" cy="2" fill="#005ab6" r="2"></circle>
            </pattern>
          </defs>
          <rect fill="url(#dotPattern)" height="100%" width="100%" x="0" y="0"></rect>
        </svg>
      </div>

      {/* Language Switcher in top right corner */}
      <div className="absolute top-md right-md z-20">
        <button 
          onClick={toggleLanguage}
          className="font-label-md text-label-md text-primary bg-white border border-outline-variant px-sm py-xs rounded hover:bg-surface-container transition-all cursor-pointer font-bold shadow-sm"
        >
          {t.langToggle}
        </button>
      </div>

      {/* Main Content Container */}
      <main className="w-full max-w-[800px] z-10 p-4">
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-xl shadow-[0_4px_12px_rgba(11,61,98,0.08)] text-center relative overflow-hidden success-bg">
          
          {/* Confetti / Success Decoration (subtle) */}
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-secondary-fixed-dim rounded-full mix-blend-multiply filter blur-2xl opacity-50"></div>
          <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-primary-fixed rounded-full mix-blend-multiply filter blur-2xl opacity-50"></div>
          
          {/* Success Checkmark Icon */}
          <div className="mb-lg inline-flex items-center justify-center w-24 h-24 rounded-full bg-[#138808]/10 animate-bounce">
            <span className="material-symbols-outlined text-[48px] text-[#138808] select-none" style={{ fontVariationSettings: "'FILL' 1" }}>
              check_circle
            </span>
          </div>

          <h1 className="font-headline-xl text-headline-xl text-navy mb-sm font-bold tracking-tight">
            {t.congratsTitle}
          </h1>
          <p className="font-body-lg text-body-lg text-on-surface-variant mb-xl max-w-[500px] mx-auto leading-relaxed">
            {t.congratsDesc}
          </p>

          {/* Rewards Bento Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-md mb-xl max-w-[600px] mx-auto text-left">
            {/* XP Reward Card */}
            <div className="bg-surface border border-[#D1E4F8] rounded-lg p-md flex items-center hover:shadow-[0_4px_12px_rgba(11,61,98,0.08)] transition-all duration-300">
              <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center mr-md flex-shrink-0">
                <span className="material-symbols-outlined select-none" style={{ fontVariationSettings: "'FILL' 1" }}>star</span>
              </div>
              <div>
                <p className="font-label-sm text-label-sm text-on-surface-variant mb-xs font-semibold">{t.rewardXpTitle}</p>
                <p className="font-headline-md text-headline-md text-primary font-bold">{t.rewardXpValue}</p>
              </div>
            </div>

            {/* Streak Reward Card */}
            <div className="bg-surface border border-[#D1E4F8] rounded-lg p-md flex items-center hover:shadow-[0_4px_12px_rgba(11,61,98,0.08)] transition-all duration-300">
              <div className="w-12 h-12 rounded-full bg-saffron/10 text-saffron flex items-center justify-center mr-md flex-shrink-0">
                <span className="material-symbols-outlined select-none" style={{ fontVariationSettings: "'FILL' 1" }}>local_fire_department</span>
              </div>
              <div>
                <p className="font-label-sm text-label-sm text-on-surface-variant mb-xs font-semibold">{t.rewardStreakTitle}</p>
                <p className="font-headline-md text-headline-md text-navy font-bold">{t.rewardStreakValue}</p>
              </div>
            </div>
          </div>

          {/* Certification Tracker Widget */}
          <div className="bg-surface-container border border-outline-variant rounded-lg p-lg mb-xl max-w-[600px] mx-auto flex flex-col md:flex-row items-center md:items-start justify-between text-left gap-md">
            <div className="mb-md md:mb-0">
              <h3 className="font-headline-md text-headline-md text-navy mb-xs flex items-center gap-xs font-bold">
                <span className="material-symbols-outlined text-secondary select-none">workspace_premium</span>
                {t.certTitle}
              </h3>
              <p className="font-body-md text-body-md text-on-surface-variant mb-md leading-relaxed">
                {t.certDesc}
              </p>
              <div className="inline-flex items-center bg-surface border border-outline-variant rounded-full px-md py-sm shadow-sm select-none">
                <span className="font-label-md text-label-md text-navy font-bold">{t.certLevel}</span>
              </div>
            </div>

            {/* Circular Progress Gauge */}
            <div className="relative w-24 h-24 flex-shrink-0 select-none">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle className="text-surface-variant stroke-current" cx="50" cy="50" fill="transparent" r="40" strokeWidth="8"></circle>
                {/* 2 * PI * R = 2 * 3.1415 * 40 = 251.2 */}
                {/* DashOffset calculation: 251.2 * (1 - 0.62) = 95.45 */}
                <circle 
                  className="text-primary stroke-current progress-ring__circle" 
                  cx="50" 
                  cy="50" 
                  fill="transparent" 
                  r="40" 
                  strokeDasharray="251.2" 
                  strokeDashoffset="95.456" 
                  strokeLinecap="round" 
                  strokeWidth="8"
                ></circle>
              </svg>
              <div className="absolute top-0 left-0 w-full h-full flex items-center justify-center">
                <span className="font-headline-md text-headline-md font-bold text-navy">62%</span>
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row gap-md justify-center">
            <button 
              onClick={() => {
                if (user?.role === 'citizen') {
                  navigate('/learning');
                } else {
                  navigate('/dashboard');
                }
              }}
              className="font-label-md text-label-md bg-white border-2 border-primary text-primary px-lg py-[10px] rounded-lg hover:bg-primary/5 active:scale-95 transition-all flex items-center justify-center gap-xs cursor-pointer font-bold"
            >
              <span className="material-symbols-outlined text-[20px] select-none">home</span>
              {user?.role === 'citizen' 
                ? (lang === 'en' ? 'Back to Learning' : 'शिक्षण पर वापस जाएं')
                : t.btnDashboard}
            </button>
            <button 
              onClick={() => navigate('/learning')}
              className="font-label-md text-label-md bg-[#2C7BE5] text-white px-lg py-[12px] rounded-lg hover:bg-[#1C60BD] active:scale-95 transition-all flex items-center justify-center gap-xs cursor-pointer font-bold shadow-sm"
            >
              {t.btnNextLesson}
              <span className="material-symbols-outlined text-[20px] select-none">arrow_forward</span>
            </button>
          </div>

        </div>
      </main>

      {/* Styled class for layout gradient */}
      <style>{`
        .success-bg {
          background: linear-gradient(135deg, rgba(234, 243, 252, 1) 0%, rgba(255, 255, 255, 1) 100%);
        }
      `}</style>
    </div>
  );
}
