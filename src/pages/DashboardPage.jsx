import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { DEPARTMENTS, getDepartment } from '../data/departments';
import { getMessagesFor } from '../data/messages';
import useStaffTablet from '../hooks/useStaffTablet';

const translations = {
  en: {
    brandName: "GodSign",
    brandSubtitle: "ISL Accessibility",
    officerRole: "Desk Officer",
    navDashboard: "Dashboard",
    navSendTablet: "Send to Tablet",
    navLearning: "Learning Module",
    navCert: "My Certification",
    navReports: "Reports",
    navLogout: "Logout",
    tabletStatus: {
      connecting: "Tablet: Checking…",
      connected: "Tablet: Connected",
      no_tablet: "Tablet: Not connected",
      offline: "Server: Not reachable"
    },
    openKiosk: "Open the kiosk screen",
    headerDashboard: "Dashboard",
    searchPlaceholder: "Search ISL phrase or service… e.g. 'File a Complaint'",
    gridTitle: (name) => `Frequently Used — ${name}`,
    cardSendBtn: "Send",
    toastSentText: "Sent to Tablet",
    toastNoTablet: "No tablet is connected. Open the kiosk screen first.",
    toastFailed: "The message could not be sent. Please try again."
  },
  hi: {
    brandName: "गॉडसाइन",
    brandSubtitle: "आईएसएल सुगमता",
    officerRole: "डेस्क अधिकारी",
    navDashboard: "डैशबोर्ड",
    navSendTablet: "टैबलेट पर भेजें",
    navLearning: "शिक्षण मॉड्यूल",
    navCert: "मेरा प्रमाणन",
    navReports: "रिपोर्ट्स",
    navLogout: "लॉगआउट",
    tabletStatus: {
      connecting: "टैबलेट: जांच हो रही है…",
      connected: "टैबलेट: जुड़ा हुआ है",
      no_tablet: "टैबलेट: जुड़ा नहीं है",
      offline: "सर्वर: संपर्क नहीं हो पा रहा"
    },
    openKiosk: "किओस्क स्क्रीन खोलें",
    headerDashboard: "डैशबोर्ड",
    searchPlaceholder: "आईएसएल वाक्यांश या सेवा खोजें... उदा. 'शिकायत दर्ज करें'",
    gridTitle: (name) => `अक्सर उपयोग किए जाने वाले — ${name}`,
    cardSendBtn: "भेजें",
    toastSentText: "टैबलेट पर भेजा गया",
    toastNoTablet: "कोई टैबलेट जुड़ा नहीं है। पहले किओस्क स्क्रीन खोलें।",
    toastFailed: "संदेश नहीं भेजा जा सका। कृपया पुनः प्रयास करें।"
  }
};


export default function DashboardPage() {
  const { user, logout } = useAuth();
  const phraseList = getMessagesFor(user);
  const department = getDepartment(user) ?? DEPARTMENTS.police;
  const { kioskLink, status, sendMessage } = useStaffTablet();
  const [lang, setLang] = useState('en');
  
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMessage, setToastMessage] = useState(null); // { ok, text } or null
  const [currentTime, setCurrentTime] = useState('');
  const toastTimerRef = useRef(null);

  const navigate = useNavigate();
  const t = translations[lang];

  // Format date and time
  useEffect(() => {
    const updateTime = () => {
      const date = new Date();
      const options = { 
        month: 'short', 
        day: 'numeric', 
        year: 'numeric', 
        hour: 'numeric', 
        minute: '2-digit',
        hour12: true 
      };
      setCurrentTime(date.toLocaleDateString(lang === 'en' ? 'en-US' : 'hi-IN', options));
    };
    updateTime();
    const interval = setInterval(updateTime, 60000);
    return () => {
      clearInterval(interval);
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, [lang]);

  const handleSendToTablet = async (message) => {
    const sent = status === 'connected' && (await sendMessage(message.id));
    const text = sent ? `${t.toastSentText} — '${message[lang]}'` : status === 'no_tablet' ? t.toastNoTablet : t.toastFailed;

    clearTimeout(toastTimerRef.current);
    setToastMessage({ ok: sent, text });
    toastTimerRef.current = setTimeout(() => setToastMessage(null), 4000);
  };

  // Filter phrases based on search input
  const filteredPhrases = phraseList.filter(phrase => {
    const query = searchQuery.toLowerCase();
    return (
      phrase.en.toLowerCase().includes(query) ||
      phrase.hi.includes(query)
    );
  });

  return (
    <div className="bg-surface text-on-surface h-screen overflow-hidden flex font-sans transition-colors duration-300">
      
      {/* Sidebar */}
      <aside className="w-[240px] bg-surface-container-lowest border-r border-outline-variant flex flex-col h-full shrink-0 select-none">
        
        {/* Brand */}
        <div 
          onClick={() => navigate('/')}
          className="p-lg border-b border-outline-variant flex items-center gap-sm cursor-pointer hover:opacity-90 transition-opacity"
        >
          <span className="material-symbols-outlined text-[32px] text-primary select-none" style={{ fontVariationSettings: "'FILL' 1" }}>
            sign_language
          </span>
          <div className="flex flex-col">
            <span className="font-headline-md text-headline-md text-navy font-bold leading-tight">
              {t.brandName}
            </span>
            <span className="font-label-sm text-label-sm text-on-surface-variant">
              {t.brandSubtitle}
            </span>
          </div>
        </div>

        {/* Profile Card */}
        <div className="p-md flex flex-col gap-sm border-b border-outline-variant bg-surface-container-low/40">
          <div className="flex items-center gap-sm">
            <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center border border-outline-variant shrink-0">
              <span className="font-bold text-primary text-sm select-none">
                {(user?.name || '').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
              </span>
            </div>
            <div>
 <div className="font-label-md text-label-md font-bold text-navy">{user?.name}</div>
              <div className="font-label-sm text-label-sm text-on-surface-variant">
                {user?.role === 'admin' ? (lang === 'en' ? 'System Administrator' : 'सिस्टम प्रशासक') : t.officerRole}
              </div>
            </div>
          </div>
          <div className="bg-surface-container py-1 px-2 rounded-lg flex items-center gap-1 text-xs border border-outline-variant/30">
            <span>🏛️</span>
            <span className="font-label-sm text-label-sm text-on-surface truncate font-medium">
 {department[lang]}
            </span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-sm flex flex-col gap-unit overflow-y-auto mt-sm">
          <a className="flex items-center gap-md px-md py-sm rounded-lg bg-primary/10 text-primary font-bold" href="/dashboard" aria-current="page">
            <span className="material-symbols-outlined select-none" style={{ fontVariationSettings: "'FILL' 1" }}>
              dashboard
            </span>
            <span className="font-label-md text-label-md">{t.navDashboard}</span>
          </a>
          
          <a 
            href={kioskLink ?? undefined}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-md px-md py-sm rounded-lg text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined select-none">send_to_mobile</span>
            <span className="font-label-md text-label-md">{t.navSendTablet}</span>
          </a>
          
          <a 
            onClick={() => navigate('/live-translation')}
            className="flex items-center gap-md px-md py-sm rounded-lg text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined select-none">translate</span>
            <span className="font-label-md text-label-md">{lang === 'en' ? 'Live Translation' : 'लाइव अनुवाद'}</span>
          </a>

          <a 
            onClick={() => navigate('/learning')}
            className="flex items-center gap-md px-md py-sm rounded-lg text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined select-none">school</span>
            <span className="font-label-md text-label-md">{t.navLearning}</span>
          </a>
          
          <a 
            onClick={() => navigate('/learning-complete')}
            className="flex items-center gap-md px-md py-sm rounded-lg text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined select-none">workspace_premium</span>
            <span className="font-label-md text-label-md">{t.navCert}</span>
          </a>
          
          <a 
            onClick={() => navigate('/reports')}
            className="flex items-center gap-md px-md py-sm rounded-lg text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined select-none">bar_chart</span>
            <span className="font-label-md text-label-md">{t.navReports}</span>
          </a>
          
          <a 
            onClick={() => navigate('/profile')}
            className="flex items-center gap-md px-md py-sm rounded-lg text-on-surface-variant hover:bg-surface-container hover:text-on-surface transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined select-none">account_circle</span>
            <span className="font-label-md text-label-md">{lang === 'en' ? 'Profile' : 'प्रोफ़ाइल'}</span>
          </a>

          <div className="h-px bg-outline-variant my-sm mx-md"></div>
          
          <a 
            onClick={async () => {
              await logout();
              navigate('/login');
            }}
            className="flex items-center gap-md px-md py-sm rounded-lg text-on-surface-variant hover:bg-error-container hover:text-error transition-colors mt-auto cursor-pointer"
          >
            <span className="material-symbols-outlined select-none">logout</span>
            <span className="font-label-md text-label-md font-semibold">{t.navLogout}</span>
          </a>
        </nav>

        {/* Tablet Status bottom */}
        <div className="p-md border-t border-outline-variant bg-surface-container-lowest select-none">
          <div className="flex items-center gap-2">
            <div
              aria-hidden="true"
              className={`w-2 h-2 rounded-full ${status === 'connected' ? 'bg-[#138808] animate-pulse' : 'bg-outline'}`}
            ></div>
            <div role="status" className="font-label-sm text-label-sm text-on-surface-variant font-medium">
              {t.tabletStatus[status]}
            </div>
          </div>
          {status === 'no_tablet' && (
            <a
              href={kioskLink}
              target="_blank"
              rel="noreferrer"
              className="mt-xs inline-block font-label-sm text-label-sm text-primary underline font-semibold"
            >
              {t.openKiosk}
            </a>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-full overflow-hidden bg-custom-bg/30">
        
        {/* Top Header */}
        <header className="bg-surface border-b border-outline-variant flex justify-between items-center w-full px-lg py-md z-10 select-none">
          <div className="font-headline-md text-headline-md text-navy font-bold">
            {t.headerDashboard}
          </div>
          
          <div className="flex items-center gap-lg">
            {/* Language Switcher */}
            <div className="flex items-center bg-surface-container rounded-lg p-xs border border-outline-variant/30">
              <button 
                onClick={() => setLang('en')}
                className={`px-3 py-1 rounded font-label-sm text-label-sm font-semibold transition-all ${lang === 'en' ? 'bg-navy text-white shadow-sm' : 'text-on-surface-variant hover:text-on-surface'}`}
              >
                EN
              </button>
              <button 
                onClick={() => setLang('hi')}
                className={`px-3 py-1 rounded font-label-sm text-label-sm font-semibold transition-all ${lang === 'hi' ? 'bg-navy text-white shadow-sm' : 'text-on-surface-variant hover:text-on-surface'}`}
              >
                हिं
              </button>
            </div>
            
            {/* Timestamp */}
            <div className="font-label-sm text-label-sm text-on-surface-variant font-medium hidden md:block">
              {currentTime}
            </div>

          </div>
        </header>

        {/* Scrollable Main Content Dashboard */}
        <main className="flex-1 overflow-y-auto p-lg lg:p-xl flex flex-col gap-xl">
          <div className="max-w-container-max mx-auto w-full flex flex-col gap-xl relative">
            
            {/* Sent-to-Tablet Toast notification */}
            {toastMessage && (
              <div
                role="status"
                className={`fixed top-20 right-6 border px-md py-sm rounded-lg shadow flex items-center gap-sm z-30 animate-slideDown ${
                  toastMessage.ok ? 'bg-[#e8f5e9] border-[#138808] text-[#0b5c04]' : 'bg-red-50 border-red-300 text-red-800'
                }`}
              >
                <span aria-hidden="true" className="material-symbols-outlined select-none">
                  {toastMessage.ok ? 'check_circle' : 'error'}
                </span>
                <span className="font-label-md text-label-md font-bold">{toastMessage.text}</span>
              </div>
            )}

            {/* Search Input bar */}
            <div className="relative w-full">
              <span className="material-symbols-outlined absolute left-md top-1/2 -translate-y-1/2 text-on-surface-variant select-none">
                search
              </span>
              <input 
                className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg py-3 pl-12 pr-4 font-body-md text-body-md focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all shadow-sm" 
                placeholder={t.searchPlaceholder} 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                type="text"
              />
            </div>

            {/* Interactive Grid Phrase section */}
            <section className="flex flex-col gap-md">
              <h2 className="font-headline-md text-headline-md text-navy flex items-center gap-sm select-none font-bold">
<span className="material-symbols-outlined select-none">{department.icon}</span>
                {t.gridTitle(department[lang])}
              </h2>
              
              {filteredPhrases.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-md">
                  {filteredPhrases.map((phrase) => {
                    const text = lang === 'en' ? phrase.en : phrase.hi;
                    return (
                      <div 
                        key={phrase.id}
                        onClick={() => handleSendToTablet(phrase)}
                        className="group bg-surface-container-lowest border border-outline-variant rounded-lg p-md flex items-start gap-md hover:shadow-md hover:border-primary transition-all cursor-pointer relative h-[105px] overflow-hidden"
                      >
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0 text-primary group-hover:scale-105 transition-transform duration-300">
                          <span className="material-symbols-outlined select-none">{phrase.icon}</span>
                        </div>
                        <div className="flex flex-col flex-1 pr-6">
                          <span className="font-label-md text-label-md font-bold text-navy group-hover:text-primary transition-colors leading-snug">
                            {text}
                          </span>
                        </div>
                        {/* Hover Send badge */}
                        <div className="absolute bottom-2 right-3 opacity-0 group-hover:opacity-100 transition-opacity text-primary flex items-center gap-0.5 select-none animate-fadeIn font-semibold text-xs">
                          <span>{t.cardSendBtn}</span>
                          <span className="material-symbols-outlined text-[14px]">send</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="bg-surface-container-lowest border border-outline-variant border-dashed rounded-lg p-xl text-center select-none">
                  <span className="material-symbols-outlined text-[40px] text-outline mb-sm">search_off</span>
                  <p className="font-body-md text-body-md text-on-surface-variant font-medium">
                    No results found for "{searchQuery}"
                  </p>
                </div>
              )}
            </section>

          </div>
        </main>
      </div>

    </div>
  );
}
