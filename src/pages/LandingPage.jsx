import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Heart, Landmark, Car } from "lucide-react";
import { getVideoUrl } from "../utils/signVideos";

const translations = {
  en: {
    brandName: "GodSign",
    navSolution: "Solution",
    navHowItWorks: "How It Works",
    navDepartments: "For Departments",
    navKiosk: "Citizen Kiosk",
    btnSignIn: "Sign In",
    heroTitle1: "One Platform.",
    heroTitle2: "Infinite Inclusion.",
    heroSubtitle: "Helps government counters and deaf visitors understand each other, with ready-made Indian Sign Language videos and camera practice for staff.",
    heroSupportText: "A Yuva 6.0 hackathon project for Indian Sign Language",
    btnLoginPortal: "Login to Portal",
    btnViewKiosk: "View Kiosk Terminal",
    liveCounterBadge: "Kiosk",
    liveCounterTitle: "\"How can I help you?\" in ISL",
    viewKioskFlow: "View Kiosk Flow",
    stat1Val: "26",
    stat1Lbl: "Letters to Practise",
    stat2Val: "19",
    stat2Lbl: "ISL Message Videos",
    stat3Val: "4",
    stat3Lbl: "Departments",
    stat4Val: "2",
    stat4Lbl: "Languages: English and Hindi",
    featuresSectionBadge: "Core Capabilities",
    featuresSectionTitle: "Everything accessibility needs, in one place",
    featuresSectionSub: "Built for public service counters that want to serve deaf visitors better.",
    cap1Title: "Camera Sign Practice",
    cap1Desc: "Practise the ISL alphabet with your webcam. Hand tracking runs in your browser, so your video never leaves your computer.",
    cap2Title: "ISL Message Videos",
    cap2Desc: "Short videos fingerspell the key word of each message in Indian Sign Language, with captions in English and Hindi.",
    cap3Title: "Learning and Certificate",
    cap3Desc: "Pass all 26 letters and watch your department's 6 message videos to earn a certificate of completion.",
    cap4Title: "Staff Dashboard",
    cap4Desc: "Find a ready message, send it to the counter's tablet with one click, and see whether the tablet is connected.",
    howItWorksTitle: "How It Works at a Counter",
    howItWorksSub: "A tablet for the visitor and a dashboard for the officer.",
    step1Title: "Visitor Chooses a Request",
    step1Desc: "The visitor taps a large card on the tablet, such as filing a complaint or booking an appointment.",
    step2Title: "Tablet Plays ISL Video",
    step2Desc: "The tablet fingerspells the key word in ISL and shows the full message in English or Hindi.",
    step3Title: "Officer Replies",
    step3Desc: "The officer picks a message on the dashboard and it appears on the tablet straight away.",
    step4Title: "Visitor Rates the Visit",
    step4Desc: "The visitor taps a face to rate the visit, and the tablet returns to the welcome screen.",
    deptTitle: "Departments",
    deptSub: "Each department has its own messages, tablet and reports.",
    dept1: "Police",
    dept2: "Health",
    dept3: "Revenue",
    dept4: "Transport",
    empowerTitle: "See how each counter is doing.",
    empowerDesc: "Reports show how many messages were sent, how visitors rated their visits, and how far each officer has come with learning ISL.",
    btnEnterDashboard: "Enter Dashboard",
    bento1Title: "Staff Dashboard",
    bento1Desc: "Send messages to the counter's tablet.",
    bento2Title: "Interactive Learning",
    bento2Desc: "The ISL alphabet and message videos.",
    bento3Title: "Reports",
    bento3Desc: "Messages, ratings and staff progress.",
    ctaTitle: "Try GodSign",
    ctaSub: "Sign in with a demo account to explore the project with sample data.",
    footerMission: "Making public counters easier to use for deaf visitors.",
    footerQuickTitle: "Quick Links",
    footerProjectTitle: "Project"
  },
  hi: {
    brandName: "गॉडसाइन",
    navSolution: "समाधान",
    navHowItWorks: "यह कैसे काम करता है",
    navDepartments: "विभागों के लिए",
    navKiosk: "नागरिक कियोस्क",
    btnSignIn: "लॉगिन करें",
    heroTitle1: "एक मंच।",
    heroTitle2: "अनंत समावेशन।",
    heroSubtitle: "तैयार भारतीय सांकेतिक भाषा वीडियो और कर्मचारियों के लिए कैमरा अभ्यास के साथ, सरकारी काउंटरों और बधिर आगंतुकों को एक-दूसरे को समझने में मदद करता है।",
    heroSupportText: "भारतीय सांकेतिक भाषा के लिए एक युवा 6.0 हैकाथॉन प्रोजेक्ट",
    btnLoginPortal: "पोर्टल में लॉगिन करें",
    btnViewKiosk: "कियोस्क टर्मिनल देखें",
    liveCounterBadge: "कियोस्क",
    liveCounterTitle: "आईएसएल में \"मैं आपकी क्या मदद कर सकता हूँ?\"",
    viewKioskFlow: "कियोस्क फ्लो देखें",
    stat1Val: "26",
    stat1Lbl: "अभ्यास के लिए अक्षर",
    stat2Val: "19",
    stat2Lbl: "आईएसएल संदेश वीडियो",
    stat3Val: "4",
    stat3Lbl: "विभाग",
    stat4Val: "2",
    stat4Lbl: "भाषाएँ: अंग्रेज़ी और हिंदी",
    featuresSectionBadge: "मुख्य क्षमताएं",
    featuresSectionTitle: "सुगमता की सभी ज़रूरतें, एक ही स्थान पर",
    featuresSectionSub: "उन सार्वजनिक सेवा काउंटरों के लिए जो बधिर आगंतुकों की बेहतर सेवा करना चाहते हैं।",
    cap1Title: "कैमरे से संकेत अभ्यास",
    cap1Desc: "अपने वेबकैम से आईएसएल वर्णमाला का अभ्यास करें। हैंड ट्रैकिंग आपके ब्राउज़र में चलती है, इसलिए आपका वीडियो आपके कंप्यूटर से बाहर नहीं जाता।",
    cap2Title: "आईएसएल संदेश वीडियो",
    cap2Desc: "छोटे वीडियो हर संदेश के मुख्य शब्द को भारतीय सांकेतिक भाषा में उंगलियों से दिखाते हैं, अंग्रेज़ी और हिंदी कैप्शन के साथ।",
    cap3Title: "शिक्षण और प्रमाणपत्र",
    cap3Desc: "पूर्णता प्रमाणपत्र पाने के लिए सभी 26 अक्षर पास करें और अपने विभाग के 6 संदेश वीडियो देखें।",
    cap4Title: "कर्मचारी डैशबोर्ड",
    cap4Desc: "तैयार संदेश खोजें, एक क्लिक में काउंटर के टैबलेट पर भेजें, और देखें कि टैबलेट जुड़ा है या नहीं।",
    howItWorksTitle: "काउंटर पर यह कैसे काम करता है",
    howItWorksSub: "आगंतुक के लिए एक टैबलेट और अधिकारी के लिए एक डैशबोर्ड।",
    step1Title: "आगंतुक अनुरोध चुनता है",
    step1Desc: "आगंतुक टैबलेट पर एक बड़ा कार्ड दबाता है, जैसे शिकायत दर्ज करना या अपॉइंटमेंट बुक करना।",
    step2Title: "टैबलेट आईएसएल वीडियो चलाता है",
    step2Desc: "टैबलेट मुख्य शब्द को आईएसएल में दिखाता है और पूरा संदेश अंग्रेज़ी या हिंदी में दिखाता है।",
    step3Title: "अधिकारी उत्तर देता है",
    step3Desc: "अधिकारी डैशबोर्ड पर संदेश चुनता है और वह तुरंत टैबलेट पर दिखता है।",
    step4Title: "आगंतुक रेटिंग देता है",
    step4Desc: "आगंतुक एक चेहरा दबाकर रेटिंग देता है, और टैबलेट स्वागत स्क्रीन पर लौट जाता है।",
    deptTitle: "विभाग",
    deptSub: "हर विभाग के अपने संदेश, टैबलेट और रिपोर्ट हैं।",
    dept1: "पुलिस",
    dept2: "स्वास्थ्य",
    dept3: "राजस्व",
    dept4: "परिवहन",
    empowerTitle: "देखें कि हर काउंटर कैसा चल रहा है।",
    empowerDesc: "रिपोर्ट दिखाती हैं कि कितने संदेश भेजे गए, आगंतुकों ने कैसी रेटिंग दी, और हर अधिकारी ने आईएसएल कितना सीखा।",
    btnEnterDashboard: "डैशबोर्ड दर्ज करें",
    bento1Title: "कर्मचारी डैशबोर्ड",
    bento1Desc: "काउंटर के टैबलेट पर संदेश भेजें।",
    bento2Title: "इंटरैक्टिव लर्निंग",
    bento2Desc: "आईएसएल वर्णमाला और संदेश वीडियो।",
    bento3Title: "रिपोर्ट",
    bento3Desc: "संदेश, रेटिंग और कर्मचारियों की प्रगति।",
    ctaTitle: "गॉडसाइन आज़माएं",
    ctaSub: "नमूना डेटा के साथ प्रोजेक्ट देखने के लिए डेमो खाते से साइन इन करें।",
    footerMission: "बधिर आगंतुकों के लिए सार्वजनिक काउंटरों को आसान बनाना।",
    footerQuickTitle: "त्वरित लिंक",
    footerProjectTitle: "प्रोजेक्ट"
  }
};

export default function LandingPage() {
  const [lang, setLang] = useState('en');
  const navigate = useNavigate();
  const t = translations[lang];

  return (
    <div className="bg-[#f9f9ff] text-on-surface min-h-screen flex flex-col font-sans transition-colors duration-300 antialiased selection:bg-secondary-container selection:text-on-secondary-container">
      
      {/* Navbar Section */}
      <nav className="bg-white border-b border-[#D1E4F8] fixed top-0 w-full z-50 py-4 select-none shadow-sm">
        <div className="w-full max-w-container-max mx-auto px-lg flex items-center justify-between">
          {/* Logo brand */}
          <div 
            onClick={() => navigate('/')}
            className="flex items-center gap-sm cursor-pointer hover:opacity-90"
          >
            <div className="w-10 h-10 bg-[#0B3D62] rounded-xl flex items-center justify-center shadow-md">
              <span className="material-symbols-outlined text-white text-2xl select-none" style={{ fontVariationSettings: "'FILL' 1" }}>
                sign_language
              </span>
            </div>
            <div>
              <span className="font-headline-md text-headline-md font-black text-[#0B3D62]">
                {t.brandName}
              </span>
            </div>
          </div>

          {/* Menu links */}
          <div className="hidden md:flex items-center gap-lg">
            <a href="#features" className="font-label-md text-label-md text-on-surface-variant hover:text-primary transition-all font-semibold">
              {t.navSolution}
            </a>
            <a href="#how-it-works" className="font-label-md text-label-md text-on-surface-variant hover:text-primary transition-all font-semibold">
              {t.navHowItWorks}
            </a>
            <a href="#departments" className="font-label-md text-label-md text-on-surface-variant hover:text-primary transition-all font-semibold">
              {t.navDepartments}
            </a>
            <a 
              onClick={() => navigate('/kiosk-idle')}
              className="font-label-md text-label-md text-on-surface-variant hover:text-primary transition-all font-semibold cursor-pointer"
            >
              {t.navKiosk}
            </a>
          </div>

          {/* Language Selector + CTA Sign in */}
          <div className="flex items-center gap-md">
            
            {/* Language switches */}
            <div className="flex items-center bg-surface-container-high rounded-full p-1 border border-outline-variant/30">
              <button 
                onClick={() => setLang('en')}
                className={`px-3 py-1 rounded-full font-label-sm text-label-sm font-semibold transition-all ${lang === 'en' ? 'bg-[#0B3D62] text-white shadow-sm' : 'text-on-surface-variant hover:text-on-surface'}`}
              >
                EN
              </button>
              <button 
                onClick={() => setLang('hi')}
                className={`px-3 py-1 rounded-full font-label-sm text-label-sm font-semibold transition-all ${lang === 'hi' ? 'bg-[#0B3D62] text-white shadow-sm' : 'text-on-surface-variant hover:text-on-surface'}`}
              >
                हिं
              </button>
            </div>

            <button 
              onClick={() => navigate('/login')}
              className="bg-white border-2 border-[#2C7BE5] text-[#2C7BE5] hover:bg-[#2C7BE5] hover:text-white px-md py-sm rounded-lg font-label-md text-label-md flex items-center gap-xs font-bold shadow-sm transition-all active:scale-95 cursor-pointer"
            >
              {t.btnSignIn}
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </button>

          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="pt-28 pb-16 bg-gradient-to-b from-[#EAF3FC]/50 to-transparent flex items-center select-none">
        <div className="w-full max-w-container-max mx-auto px-lg grid grid-cols-1 lg:grid-cols-12 gap-xl items-center">
          
          {/* Hero Left Column Text */}
          <div className="lg:col-span-7 space-y-md">
            <div className="inline-flex items-center gap-sm bg-white border border-[#D1E4F8] px-md py-sm rounded-full shadow-sm text-[#0B3D62] font-label-md text-label-md font-bold">
              <svg className="w-5 h-3.5 rounded-[2px] shadow-sm shrink-0 border border-neutral-200/30" viewBox="0 0 900 600">
                <rect width="900" height="200" fill="#FF9933"/>
                <rect y="200" width="900" height="200" fill="#FFFFFF"/>
                <rect y="400" width="900" height="200" fill="#138808"/>
                <g transform="translate(450, 300)">
                  <circle r="80" fill="none" stroke="#000080" strokeWidth="6"/>
                  <circle r="15" fill="#000080"/>
                  {Array.from({ length: 24 }).map((_, i) => {
                    const angle = (i * 360) / 24;
                    return (
                      <line
                        key={i}
                        x1="0"
                        y1="0"
                        x2={80 * Math.cos((angle * Math.PI) / 180)}
                        y2={80 * Math.sin((angle * Math.PI) / 180)}
                        stroke="#000080"
                        strokeWidth="3.5"
                      />
                    );
                  })}
                </g>
              </svg>
              {t.heroSupportText}
            </div>
            
            <h1 className="text-[54px] font-black text-[#0B3D62] leading-[1.1] tracking-tight">
              {t.heroTitle1}<br/>
              <span className="text-[#2C7BE5]">{t.heroTitle2}</span>
            </h1>
            
            <p className="font-body-lg text-body-lg text-on-surface-variant max-w-xl leading-relaxed">
              {t.heroSubtitle}
            </p>

            <div className="flex flex-wrap gap-md pt-sm">
              <button 
                onClick={() => navigate('/login')}
                className="bg-[#0B3D62] hover:bg-[#07263F] text-white font-label-md text-label-md px-lg py-4 rounded-xl flex items-center gap-sm shadow-md transition-all active:scale-95 cursor-pointer font-bold"
              >
                {t.btnLoginPortal}
                <span className="material-symbols-outlined">arrow_forward</span>
              </button>
              <button 
                onClick={() => navigate('/kiosk-idle')}
                className="bg-white border border-[#D1E4F8] hover:border-primary text-on-surface font-label-md text-label-md px-lg py-4 rounded-xl shadow-sm transition-all active:scale-95 cursor-pointer font-bold"
              >
                {t.btnViewKiosk}
              </button>
            </div>
          </div>

          {/* Hero Right Column Kiosk representation */}
          <div className="lg:col-span-5">
            <div 
              onClick={() => navigate('/kiosk-idle')}
              className="bg-white border border-[#D1E4F8] rounded-xl p-md shadow-lg flex flex-col gap-sm hover:shadow-xl transition-all cursor-pointer group transform hover:-translate-y-1 duration-300"
            >
              <div className="flex justify-between items-center select-none pb-xs border-b border-[#D1E4F8]/60">
                <div className="flex items-center gap-sm">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#138808] animate-pulse"></span>
                  <span className="font-label-sm text-label-sm text-[#0B3D62] font-black uppercase tracking-wider">
                    {t.liveCounterBadge}
                  </span>
                </div>
              </div>

              {/* A real message video, stopped on one of its signs */}
              <div className="aspect-video relative rounded-lg overflow-hidden bg-[#0F0F0F] flex items-center justify-center">
                <video
                  aria-label={t.liveCounterTitle}
                  className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500"
                  src={`${getVideoUrl('help')}#t=2`}
                  preload="metadata"
                  muted
                  playsInline
                />
                <div className="absolute inset-0 bg-black/35 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <span className="bg-[#0B3D62] text-white px-md py-sm rounded-full font-label-md text-label-md font-bold shadow flex items-center gap-xs">
                    {t.viewKioskFlow} <span className="material-symbols-outlined text-[16px]">open_in_new</span>
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-xs">
                <span className="font-label-md text-label-md text-navy font-bold">{t.liveCounterTitle}</span>
              </div>
            </div>
          </div>

        </div>
      </header>

      {/* Stats Section Bar */}
      <section className="bg-white border-y border-[#D1E4F8] py-lg select-none">
        <div className="w-full max-w-container-max mx-auto px-lg grid grid-cols-2 md:grid-cols-4 gap-md md:divide-x divide-[#D1E4F8] text-center">
          <div className="space-y-xs">
            <p className="text-[#2C7BE5] text-[40px] font-black tracking-tight">{t.stat1Val}</p>
            <p className="font-label-sm text-label-sm text-on-surface-variant font-bold uppercase tracking-wider">{t.stat1Lbl}</p>
          </div>
          <div className="space-y-xs">
            <p className="text-[#2C7BE5] text-[40px] font-black tracking-tight">{t.stat2Val}</p>
            <p className="font-label-sm text-label-sm text-on-surface-variant font-bold uppercase tracking-wider">{t.stat2Lbl}</p>
          </div>
          <div className="space-y-xs">
            <p className="text-[#2C7BE5] text-[40px] font-black tracking-tight">{t.stat3Val}</p>
            <p className="font-label-sm text-label-sm text-on-surface-variant font-bold uppercase tracking-wider">{t.stat3Lbl}</p>
          </div>
          <div className="space-y-xs">
            <p className="text-[#2C7BE5] text-[40px] font-black tracking-tight">{t.stat4Val}</p>
            <p className="font-label-sm text-label-sm text-on-surface-variant font-bold uppercase tracking-wider">{t.stat4Lbl}</p>
          </div>
        </div>
      </section>

      {/* Capabilities Features Grid Section */}
      <section id="features" className="py-xl select-none">
        <div className="w-full max-w-container-max mx-auto px-lg">
          
          {/* Header titles */}
          <div className="text-center max-w-3xl mx-auto space-y-sm mb-20">
            <div className="inline-flex items-center gap-sm bg-white border border-[#D1E4F8] px-md py-sm rounded-full text-[#2C7BE5] font-label-md text-label-md font-bold shadow-sm">
              {t.featuresSectionBadge}
            </div>
            <h2 className="text-[44px] font-black text-[#0B3D62] tracking-tight leading-none">
              {t.featuresSectionTitle}
            </h2>
            <p className="font-body-lg text-body-lg text-on-surface-variant leading-relaxed">
              {t.featuresSectionSub}
            </p>
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-lg max-w-5xl mx-auto">
            {/* Card 1 */}
            <div className="bg-white border border-[#D1E4F8] rounded-2xl p-xl space-y-md hover:shadow-lg transition-all duration-300 transform hover:-translate-y-0.5">
              <div className="w-12 h-12 rounded-xl bg-[#EAF3FC] flex items-center justify-center text-[#2C7BE5]">
                <span className="material-symbols-outlined text-[28px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                  accessibility_new
                </span>
              </div>
              <h3 className="font-headline-md text-headline-md font-bold text-[#0B3D62]">{t.cap1Title}</h3>
              <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">{t.cap1Desc}</p>
            </div>

            {/* Card 2 */}
            <div className="bg-white border border-[#D1E4F8] rounded-2xl p-xl space-y-md hover:shadow-lg transition-all duration-300 transform hover:-translate-y-0.5">
              <div className="w-12 h-12 rounded-xl bg-[#EAF3FC] flex items-center justify-center text-[#2C7BE5]">
                <span className="material-symbols-outlined text-[28px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                  video_library
                </span>
              </div>
              <h3 className="font-headline-md text-headline-md font-bold text-[#0B3D62]">{t.cap2Title}</h3>
              <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">{t.cap2Desc}</p>
            </div>

            {/* Card 3 */}
            <div className="bg-white border border-[#D1E4F8] rounded-2xl p-xl space-y-md hover:shadow-lg transition-all duration-300 transform hover:-translate-y-0.5">
              <div className="w-12 h-12 rounded-xl bg-[#EAF3FC] flex items-center justify-center text-[#2C7BE5]">
                <span className="material-symbols-outlined text-[28px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                  school
                </span>
              </div>
              <h3 className="font-headline-md text-headline-md font-bold text-[#0B3D62]">{t.cap3Title}</h3>
              <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">{t.cap3Desc}</p>
            </div>

            {/* Card 4 */}
            <div className="bg-white border border-[#D1E4F8] rounded-2xl p-xl space-y-md hover:shadow-lg transition-all duration-300 transform hover:-translate-y-0.5">
              <div className="w-12 h-12 rounded-xl bg-[#EAF3FC] flex items-center justify-center text-[#2C7BE5]">
                <span className="material-symbols-outlined text-[28px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                  desktop_windows
                </span>
              </div>
              <h3 className="font-headline-md text-headline-md font-bold text-[#0B3D62]">{t.cap4Title}</h3>
              <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">{t.cap4Desc}</p>
            </div>
          </div>

        </div>
      </section>

      {/* How it works progressions */}
      <section id="how-it-works" className="py-xl bg-[#EAF3FC]/30 border-y border-[#D1E4F8] select-none">
        <div className="w-full max-w-container-max mx-auto px-lg">
          
          <div className="text-center max-w-3xl mx-auto space-y-sm mb-20">
            <h2 className="text-[44px] font-black text-[#0B3D62] tracking-tight leading-none">
              {t.howItWorksTitle}
            </h2>
            <p className="font-body-lg text-body-lg text-on-surface-variant leading-relaxed">
              {t.howItWorksSub}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-lg max-w-5xl mx-auto">
            {/* Step 1 */}
            <div className="bg-white border border-[#D1E4F8] rounded-2xl p-lg relative hover:shadow-md transition-all">
              <div className="absolute top-sm right-sm text-outline-variant font-mono text-2xl font-black">01</div>
              <div className="w-10 h-10 rounded-lg bg-[#EAF3FC] flex items-center justify-center text-[#2C7BE5] mb-md">
                <span className="material-symbols-outlined text-[22px]">touch_app</span>
              </div>
              <h4 className="font-label-md text-label-md font-bold text-[#0B3D62] mb-sm">{t.step1Title}</h4>
              <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">{t.step1Desc}</p>
            </div>

            {/* Step 2 */}
            <div className="bg-white border border-[#D1E4F8] rounded-2xl p-lg relative hover:shadow-md transition-all">
              <div className="absolute top-sm right-sm text-outline-variant font-mono text-2xl font-black">02</div>
              <div className="w-10 h-10 rounded-lg bg-[#EAF3FC] flex items-center justify-center text-[#2C7BE5] mb-md">
                <span className="material-symbols-outlined text-[22px]">play_circle</span>
              </div>
              <h4 className="font-label-md text-label-md font-bold text-[#0B3D62] mb-sm">{t.step2Title}</h4>
              <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">{t.step2Desc}</p>
            </div>

            {/* Step 3 */}
            <div className="bg-white border border-[#D1E4F8] rounded-2xl p-lg relative hover:shadow-md transition-all">
              <div className="absolute top-sm right-sm text-outline-variant font-mono text-2xl font-black">03</div>
              <div className="w-10 h-10 rounded-lg bg-[#EAF3FC] flex items-center justify-center text-[#2C7BE5] mb-md">
                <span className="material-symbols-outlined text-[22px]">notification_important</span>
              </div>
              <h4 className="font-label-md text-label-md font-bold text-[#0B3D62] mb-sm">{t.step3Title}</h4>
              <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">{t.step3Desc}</p>
            </div>

            {/* Step 4 */}
            <div className="bg-white border border-[#D1E4F8] rounded-2xl p-lg relative hover:shadow-md transition-all">
              <div className="absolute top-sm right-sm text-outline-variant font-mono text-2xl font-black">04</div>
              <div className="w-10 h-10 rounded-lg bg-[#EAF3FC] flex items-center justify-center text-[#2C7BE5] mb-md">
                <span className="material-symbols-outlined text-[22px]">sentiment_satisfied</span>
              </div>
              <h4 className="font-label-md text-label-md font-bold text-[#0B3D62] mb-sm">{t.step4Title}</h4>
              <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">{t.step4Desc}</p>
            </div>
          </div>

        </div>
      </section>

      {/* Departments */}
      <section id="departments" className="py-xl select-none">
        <div className="w-full max-w-container-max mx-auto px-lg">

          <div className="text-center max-w-3xl mx-auto space-y-sm mb-16">
            <h2 className="text-[44px] font-black text-[#0B3D62] tracking-tight leading-none">
              {t.deptTitle}
            </h2>
            <p className="font-body-lg text-body-lg text-on-surface-variant leading-relaxed">
              {t.deptSub}
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-md max-w-4xl mx-auto">
            <div className="bg-white border border-[#D1E4F8] rounded-xl py-md px-lg text-center flex flex-col items-center gap-xs">
              <Shield size={28} className="text-[#1D6FA4]" aria-hidden="true" />
              <span className="font-label-md text-label-md text-[#0B3D62] font-black">{t.dept1}</span>
            </div>
            <div className="bg-white border border-[#D1E4F8] rounded-xl py-md px-lg text-center flex flex-col items-center gap-xs">
              <Heart size={28} className="text-[#1D6FA4]" aria-hidden="true" />
              <span className="font-label-md text-label-md text-[#0B3D62] font-black">{t.dept2}</span>
            </div>
            <div className="bg-white border border-[#D1E4F8] rounded-xl py-md px-lg text-center flex flex-col items-center gap-xs">
              <Landmark size={28} className="text-[#1D6FA4]" aria-hidden="true" />
              <span className="font-label-md text-label-md text-[#0B3D62] font-black">{t.dept3}</span>
            </div>
            <div className="bg-white border border-[#D1E4F8] rounded-xl py-md px-lg text-center flex flex-col items-center gap-xs">
              <Car size={28} className="text-[#1D6FA4]" aria-hidden="true" />
              <span className="font-label-md text-label-md text-[#0B3D62] font-black">{t.dept4}</span>
            </div>
          </div>

        </div>
      </section>

      {/* Empowering sections / Bento */}
      <section className="py-xl bg-[#EAF3FC]/30 border-t border-[#D1E4F8] select-none">
        <div className="w-full max-w-container-max mx-auto px-lg grid grid-cols-1 lg:grid-cols-12 gap-xl items-center">
          
          {/* Empower Left Info */}
          <div className="lg:col-span-6 space-y-md">
            <div className="inline-flex items-center gap-sm bg-white border border-[#D1E4F8] px-md py-sm rounded-full text-[#138808] font-label-md text-label-md font-bold shadow-sm">
              <span className="w-2 h-2 rounded-full bg-[#138808]"></span>
              {t.bento3Title}
            </div>
            <h2 className="text-[44px] font-black text-[#0B3D62] leading-tight tracking-tight">
              {t.empowerTitle}
            </h2>
            <p className="font-body-lg text-body-lg text-on-surface-variant leading-relaxed">
              {t.empowerDesc}
            </p>
            <button 
              onClick={() => navigate('/dashboard')}
              className="bg-[#2C7BE5] hover:bg-[#1A5BB5] text-white font-label-md text-label-md px-lg py-sm rounded-lg flex items-center gap-xs shadow-sm transition-all active:scale-95 cursor-pointer font-bold"
            >
              {t.btnEnterDashboard}
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </button>
          </div>

          {/* Empower Right Bento boxes */}
          <div className="lg:col-span-6 flex flex-col gap-md">
            <div 
              onClick={() => navigate('/dashboard')}
              className="bg-white border border-[#D1E4F8] p-md rounded-xl flex items-center justify-between hover:shadow-md cursor-pointer transition-all"
            >
              <div className="flex items-center gap-md">
                <div className="w-10 h-10 rounded-lg bg-[#EAF3FC] flex items-center justify-center text-primary">
                  <span className="material-symbols-outlined text-[22px]">checklist</span>
                </div>
                <div>
                  <h4 className="font-label-md text-label-md text-navy font-bold">{t.bento1Title}</h4>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">{t.bento1Desc}</p>
                </div>
              </div>
              <span className="material-symbols-outlined text-outline text-[20px]">chevron_right</span>
            </div>

            <div 
              onClick={() => navigate('/learning')}
              className="bg-white border border-[#D1E4F8] p-md rounded-xl flex items-center justify-between hover:shadow-md cursor-pointer transition-all"
            >
              <div className="flex items-center gap-md">
                <div className="w-10 h-10 rounded-lg bg-[#EAF3FC] flex items-center justify-center text-primary">
                  <span className="material-symbols-outlined text-[22px]">school</span>
                </div>
                <div>
                  <h4 className="font-label-md text-label-md text-navy font-bold">{t.bento2Title}</h4>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">{t.bento2Desc}</p>
                </div>
              </div>
              <span className="material-symbols-outlined text-outline text-[20px]">chevron_right</span>
            </div>

            <div 
              onClick={() => navigate('/reports')}
              className="bg-white border border-[#D1E4F8] p-md rounded-xl flex items-center justify-between hover:shadow-md cursor-pointer transition-all"
            >
              <div className="flex items-center gap-md">
                <div className="w-10 h-10 rounded-lg bg-[#EAF3FC] flex items-center justify-center text-primary">
                  <span className="material-symbols-outlined text-[22px]">contact_page</span>
                </div>
                <div>
                  <h4 className="font-label-md text-label-md text-navy font-bold">{t.bento3Title}</h4>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">{t.bento3Desc}</p>
                </div>
              </div>
              <span className="material-symbols-outlined text-outline text-[20px]">chevron_right</span>
            </div>
          </div>

        </div>
      </section>

      {/* Boxed CTA banner */}
      <section className="py-xl select-none">
        <div className="w-full max-w-4xl mx-auto px-lg">
          <div className="bg-[#0B3D62] rounded-2xl py-10 px-8 text-center text-white space-y-md shadow-md relative overflow-hidden">
            {/* Background design elements */}
            <div className="absolute -top-12 -left-12 w-32 h-32 bg-white/10 rounded-full blur-xl pointer-events-none"></div>
            <div className="absolute -bottom-12 -right-12 w-48 h-48 bg-white/5 rounded-full blur-xl pointer-events-none"></div>
            
            <h2 className="text-3xl font-black tracking-tight">{t.ctaTitle}</h2>
            <p className="font-body-md text-body-sm text-primary-fixed-dim/90 max-w-lg mx-auto leading-relaxed">
              {t.ctaSub}
            </p>
            
            <div className="flex flex-wrap gap-md justify-center pt-xs">
              <button 
                onClick={() => navigate('/login')}
                className="bg-[#2C7BE5] hover:bg-[#1C60BD] text-white px-md py-2.5 rounded-lg font-label-md text-label-md font-bold transition-all shadow-sm active:scale-95 cursor-pointer"
              >
                {t.btnLoginPortal}
              </button>
              <button 
                onClick={() => navigate('/kiosk-idle')}
                className="bg-white/10 hover:bg-white/20 border border-white/25 text-white px-md py-2.5 rounded-lg font-label-md text-label-md font-bold transition-all active:scale-95 cursor-pointer"
              >
                {t.btnViewKiosk}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer link lists */}
      <footer className="bg-[#0B3D62] text-white border-t border-white/10 py-xl select-none mt-auto">
        <div className="w-full max-w-container-max mx-auto px-lg grid grid-cols-1 md:grid-cols-12 gap-xl pb-lg border-b border-white/10">
          
          {/* Logo description */}
          <div className="md:col-span-6 space-y-md">
            <div className="flex items-center gap-sm">
              <div className="w-8 h-8 bg-white text-[#0B3D62] rounded-lg flex items-center justify-center shadow-md">
                <span className="material-symbols-outlined text-[18px] font-black" style={{ fontVariationSettings: "'FILL' 1" }}>
                  sign_language
                </span>
              </div>
              <span className="font-headline-md text-headline-md font-black">{t.brandName}</span>
            </div>
            <p className="font-body-sm text-body-sm text-primary-fixed-dim leading-relaxed max-w-xs">
              {t.footerMission}
            </p>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-3 space-y-sm">
            <h4 className="font-label-md text-label-md font-black text-white/50 uppercase tracking-wider">
              {t.footerQuickTitle}
            </h4>
            <div className="flex flex-col gap-xs font-body-sm text-body-sm text-primary-fixed-dim">
              <a onClick={() => navigate('/login')} className="hover:text-white cursor-pointer transition-colors">Operator Login</a>
              <a onClick={() => navigate('/kiosk-idle')} className="hover:text-white cursor-pointer transition-colors">Kiosk Welcome</a>
              <a onClick={() => navigate('/learning')} className="hover:text-white cursor-pointer transition-colors">Learning Desk</a>
              <a onClick={() => navigate('/reports')} className="hover:text-white cursor-pointer transition-colors">Reports</a>
            </div>
          </div>

          {/* Project */}
          <div className="md:col-span-3 space-y-sm">
            <h4 className="font-label-md text-label-md font-black text-white/50 uppercase tracking-wider">
              {t.footerProjectTitle}
            </h4>
            <div className="flex flex-col gap-xs font-body-sm text-body-sm text-primary-fixed-dim">
              <a href="https://github.com/Harsh20056/GodSign_ISL" target="_blank" rel="noreferrer" className="hover:text-white transition-colors">Source code on GitHub</a>
              <a href="https://data.mendeley.com/datasets/2tj6c7pzfk/3" target="_blank" rel="noreferrer" className="hover:text-white transition-colors">ISL photo dataset (CC BY 4.0)</a>
            </div>
          </div>

        </div>

        <div className="w-full max-w-container-max mx-auto px-lg pt-lg flex flex-col md:flex-row justify-between items-center gap-md select-none text-primary-fixed-dim font-label-sm text-label-sm">
          <p>© 2026 GodSign</p>
          <p>Made with ❤️ for every citizen of India</p>
        </div>
      </footer>

    </div>
  );
}
