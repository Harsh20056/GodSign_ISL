import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const translations = {
  en: {
    brand: "GodSign | ISL Accessibility Initiative",
    navHome: "Home",
    navAbout: "About",
    navInstitutions: "Participating Institutions",
    navLearning: "Learning Module",
    navContact: "Contact",
    langToggle: "EN | हिं",
    loginBtn: "Operator Login",
    heroTitle: "Communicate Today. Learn Over Time. Certify Forever.",
    heroSubtitle: "GodSign brings Indian Sign Language to every government service counter — so no citizen is ever left behind.",
    seeHowBtn: "See How It Works ↓",
    govtBtn: "For Govt. Partners",
    statDeaf: "18M+",
    statDeafSub: "Deaf Citizens",
    statDepts: "4",
    statDeptsSub: "Departments",
    statSupport: "Real-time",
    statSupportSub: "ISL Support",
    capabilitiesTitle: "Core Capabilities",
    cap1Title: "Instant ISL Communication",
    cap1Desc: "Pre-recorded, verified offline ISL videos for immediate counter assistance without requiring internet access.",
    cap2Title: "Staff Learning & Certification",
    cap2Desc: "Interactive learning modules featuring MediaPipe hand-tracking to evaluate and certify government staff in basic ISL.",
    cap3Title: "Government Dashboard",
    cap3Desc: "Comprehensive district-wise tracking of interactions, learning progress, and overall accessibility impact.",
    howItWorksTitle: "How It Works",
    step1: "Visitor arrives at counter",
    step2: "Operator selects service need",
    step3: "Tablet plays ISL instruction",
    step4: "Visitor confirms via tap",
    step5: "Interaction complete",
    deploymentsTitle: "Active Deployments",
    deploy1: "Police Stations",
    deploy1Status: "240 Active",
    deploy2: "Hospitals",
    deploy2Status: "115 Active",
    deploy3: "Banks / CSCs",
    deploy3Status: "50 Pending",
    deploy4: "Colleges",
    deploy4Status: "89 Active",
    footerDesc: "© 2024 GodSign ISL Accessibility Initiative. Government of India.",
    footerSub: "Digital India Mission | RPwD Act Compliant",
    linksTitle: "Important Links",
    link1: "Ministry of Social Justice",
    link2: "Digital India",
    resTitle: "Resources",
    res1: "Accessibility Guidelines",
    res2: "Privacy Policy",
    res3: "Contact Us"
  },
  hi: {
    brand: "गॉडसाइन | आईएसएल सुगमता पहल",
    navHome: "मुख्यपृष्ठ",
    navAbout: "हमारे बारे में",
    navInstitutions: "भागीदार संस्थान",
    navLearning: "शिक्षण मॉड्यूल",
    navContact: "संपर्क करें",
    langToggle: "हिं | EN",
    loginBtn: "ऑपरेटर लॉगिन",
    heroTitle: "आज ही संवाद करें। समय के साथ सीखें। सदैव के लिए प्रमाणित हों।",
    heroSubtitle: "गॉडसाइन भारतीय सांकेतिक भाषा (ISL) को हर सरकारी सेवा काउंटर पर लाता है — ताकि कोई भी नागरिक पीछे न छूटे।",
    seeHowBtn: "देखें कि यह कैसे काम करता है ↓",
    govtBtn: "सरकारी भागीदारों के लिए",
    statDeaf: "1.8 करोड़+",
    statDeafSub: "मूक-बधिर नागरिक",
    statDepts: "4",
    statDeptsSub: "सरकारी विभाग",
    statSupport: "रियल-टाइम",
    statSupportSub: "ISL सहायता",
    capabilitiesTitle: "मुख्य क्षमताएं",
    cap1Title: "त्वरित आईएसएल संवाद",
    cap1Desc: "बिना इंटरनेट कनेक्टिविटी के तत्काल काउंटर सहायता के लिए पूर्व-रिकॉर्डेड, सत्यापित ऑफलाइन आईएसएल वीडियो।",
    cap2Title: "कर्मचारी प्रशिक्षण और प्रमाणन",
    cap2Desc: "कर्मचारियों को बुनियादी आईएसएल में प्रशिक्षित और प्रमाणित करने के लिए मीडियापाइप हैंड-ट्रैकिंग युक्त इंटरैक्टिव लर्निंग मॉड्यूल।",
    cap3Title: "सरकारी डैशबोर्ड",
    cap3Desc: "संवादों, शिक्षण प्रगति और समग्र सुगमता प्रभाव का विस्तृत जिला-वार ट्रैकिंग डैशबोर्ड।",
    howItWorksTitle: "यह कैसे काम करता है",
    step1: "आगंतुक काउंटर पर पहुंचता है",
    step2: "ऑपरेटर सेवा की आवश्यकता का चयन करता है",
    step3: "टैबलेट पर आईएसएल निर्देश चलते हैं",
    step4: "आगंतुक टैप के माध्यम से पुष्टि करता है",
    step5: "बातचीत पूरी हुई",
    deploymentsTitle: "सक्रिय परिनियोजन",
    deploy1: "पुलिस थाने",
    deploy1Status: "240 सक्रिय",
    deploy2: "अस्पताल",
    deploy2Status: "115 सक्रिय",
    deploy3: "बैंक / सीएससी",
    deploy3Status: "50 लंबित",
    deploy4: "कॉलेज",
    deploy4Status: "89 सक्रिय",
    footerDesc: "© 2024 गॉडसाइन आईएसएल सुगमता पहल। भारत सरकार।",
    footerSub: "डिजिटल इंडिया मिशन | दिव्यांगजन अधिकार अधिनियम (RPwD) अनुपालन",
    linksTitle: "महत्वपूर्ण लिंक",
    link1: "सामाजिक न्याय मंत्रालय",
    link2: "डिजिटल इंडिया",
    resTitle: "संसाधन",
    res1: "सुगमता दिशानिर्देश",
    res2: "गोपनीयता नीति",
    res3: "संपर्क करें"
  }
};

export default function LandingPage() {
  const [lang, setLang] = useState('en');
  const navigate = useNavigate();

  const t = translations[lang];

  const toggleLanguage = () => {
    setLang(prev => prev === 'en' ? 'hi' : 'en');
  };

  const scrollToHowItWorks = () => {
    const section = document.getElementById('how-it-works');
    if (section) {
      section.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="bg-background text-on-background font-body-md antialiased min-h-screen flex flex-col transition-colors duration-300">
      {/* Top Navigation */}
      <header className="bg-surface dark:bg-surface-dim top-0 sticky border-b border-outline-variant flat z-50 transition-colors duration-300">
        <div className="flex justify-between items-center w-full px-lg py-md max-w-container-max mx-auto">
          {/* Brand */}
          <div className="flex items-center gap-sm">
            <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center text-on-primary shadow-sm hover:scale-105 transition-transform duration-300">
              <span className="material-symbols-outlined select-none" data-icon="account_balance">account_balance</span>
            </div>
            <h1 className="font-headline-md text-headline-md font-bold text-navy select-none">
              {t.brand}
            </h1>
          </div>
          
          {/* Main Nav (Hidden on Mobile) */}
          <nav className="hidden md:flex gap-lg items-center">
            <a 
              className="text-primary font-bold border-b-2 border-primary pb-1 transition-colors duration-200" 
              href="#"
            >
              {t.navHome}
            </a>
            <a 
              className="text-on-surface-variant font-label-md hover:text-primary transition-colors duration-200" 
              href="#capabilities"
            >
              {t.navAbout}
            </a>
            <a 
              className="text-on-surface-variant font-label-md hover:text-primary transition-colors duration-200" 
              href="#deployments"
            >
              {t.navInstitutions}
            </a>
            <a 
              className="text-on-surface-variant font-label-md hover:text-primary transition-colors duration-200" 
              href="#"
              onClick={(e) => { e.preventDefault(); navigate('/learning'); }}
            >
              {t.navLearning}
            </a>
            <a 
              className="text-on-surface-variant font-label-md hover:text-primary transition-colors duration-200" 
              href="#footer"
            >
              {t.navContact}
            </a>
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-md">
            <button 
              onClick={toggleLanguage}
              className="border border-outline px-sm py-xs rounded font-label-sm text-label-sm text-on-surface hover:bg-surface-variant active:scale-95 transition-all duration-200 cursor-pointer font-semibold"
            >
              {t.langToggle}
            </button>
            <button 
              onClick={() => navigate('/login')}
              className="bg-primary text-on-primary px-md py-sm rounded-xl font-label-md text-label-md hover:bg-primary-container hover:shadow-md active:scale-95 transition-all duration-200 flex items-center gap-xs cursor-pointer"
            >
              {t.loginBtn} 
              <span className="material-symbols-outlined text-[16px] select-none" data-icon="arrow_forward">arrow_forward</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Canvas */}
      <main className="flex-grow">
        {/* Hero Section */}
        <section className="bg-surface-container-low py-xl px-margin-mobile md:px-lg transition-colors duration-300">
          <div className="max-w-container-max mx-auto grid grid-cols-1 lg:grid-cols-2 gap-xl items-center">
            
            {/* Left Hero Content */}
            <div className="flex flex-col gap-md">
              <h2 className="font-headline-xl text-headline-xl text-on-surface leading-tight tracking-tight">
                {t.heroTitle}
              </h2>
              <p className="font-body-lg text-body-lg text-on-surface-variant max-w-lg">
                {t.heroSubtitle}
              </p>
              
              <div className="flex flex-wrap gap-md mt-sm">
                <button 
                  onClick={scrollToHowItWorks}
                  className="bg-primary text-on-primary px-lg py-sm rounded-xl font-label-md text-label-md hover:bg-primary-container hover:shadow-md active:scale-95 transition-all duration-200 cursor-pointer"
                >
                  {t.seeHowBtn}
                </button>
                <button 
                  onClick={() => navigate('/login')}
                  className="border-2 border-primary text-primary px-lg py-sm rounded-xl font-label-md text-label-md hover:bg-surface-variant active:scale-95 transition-all duration-200 cursor-pointer"
                >
                  {t.govtBtn}
                </button>
              </div>

              {/* Stats Strip */}
              <div className="grid grid-cols-3 gap-sm mt-lg pt-lg border-t border-outline-variant">
                <div>
                  <div className="font-headline-lg text-headline-lg text-primary font-bold">
                    {t.statDeaf}
                  </div>
                  <div className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
                    {t.statDeafSub}
                  </div>
                </div>
                <div>
                  <div className="font-headline-lg text-headline-lg text-primary font-bold">
                    {t.statDepts}
                  </div>
                  <div className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
                    {t.statDeptsSub}
                  </div>
                </div>
                <div>
                  <div className="font-headline-lg text-headline-lg text-primary font-bold">
                    {t.statSupport}
                  </div>
                  <div className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
                    {t.statSupportSub}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Hero Video/Image Frame */}
            <div className="relative w-full aspect-video rounded-xl overflow-hidden border-4 border-surface-container-highest shadow-md hover:shadow-xl transition-all duration-300">
              <img 
                className="w-full h-full object-cover select-none" 
                alt="A sleek digital tablet displaying Indian Sign Language interface in a government office setting" 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuC9pXY29xDlfKXfTtuBrd7R7GDI1Rem4i4fPadYyai_HnxivXUjQDy_HVcWSviGvR_vZ-C29Bh8qM3ybY408tPFfcRBKeNkeMfqH1Ufy3AgEJRto90LkMPMZrdeZP15tpFBB7UY5nYnFBD85WO26sNGzhIRWDRs9QI5hKCNtzv7B8HYQ9ia4HI36_31XAGymQpsweZFH15HWkV5lLGIAfrOts0C0YgJldEc4xv-2ggaeGUWEqAyJx45"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent pointer-events-none"></div>
              {/* Play symbol micro-animation */}
              <div className="absolute inset-0 flex items-center justify-center">
                <button 
                  onClick={scrollToHowItWorks}
                  className="w-16 h-16 rounded-full bg-white/90 hover:bg-white text-primary flex items-center justify-center shadow-lg hover:scale-110 active:scale-95 transition-all duration-300 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[36px] ml-1 select-none" data-icon="play_arrow">play_arrow</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Feature Cards Section */}
        <section id="capabilities" className="py-xl px-margin-mobile md:px-lg bg-surface transition-colors duration-300">
          <div className="max-w-container-max mx-auto">
            <h3 className="font-headline-lg text-headline-lg text-center mb-xl text-on-surface font-bold">
              {t.capabilitiesTitle}
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-lg">
              {/* Card 1 */}
              <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-lg border-l-4 border-l-primary flex flex-col gap-sm shadow-sm hover:-translate-y-1 hover:shadow-md transition-all duration-300">
                <div className="w-12 h-12 bg-primary-container text-on-primary-container rounded-lg flex items-center justify-center mb-sm">
                  <span className="material-symbols-outlined select-none" data-icon="forum">forum</span>
                </div>
                <h4 className="font-headline-md text-headline-md text-on-surface font-semibold">
                  {t.cap1Title}
                </h4>
                <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                  {t.cap1Desc}
                </p>
              </div>

              {/* Card 2 */}
              <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-lg border-l-4 border-l-primary flex flex-col gap-sm shadow-sm hover:-translate-y-1 hover:shadow-md transition-all duration-300">
                <div className="w-12 h-12 bg-primary-container text-on-primary-container rounded-lg flex items-center justify-center mb-sm">
                  <span className="material-symbols-outlined select-none" data-icon="school">school</span>
                </div>
                <h4 className="font-headline-md text-headline-md text-on-surface font-semibold">
                  {t.cap2Title}
                </h4>
                <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                  {t.cap2Desc}
                </p>
              </div>

              {/* Card 3 */}
              <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-lg border-l-4 border-l-primary flex flex-col gap-sm shadow-sm hover:-translate-y-1 hover:shadow-md transition-all duration-300">
                <div className="w-12 h-12 bg-primary-container text-on-primary-container rounded-lg flex items-center justify-center mb-sm">
                  <span className="material-symbols-outlined select-none" data-icon="dashboard">dashboard</span>
                </div>
                <h4 className="font-headline-md text-headline-md text-on-surface font-semibold">
                  {t.cap3Title}
                </h4>
                <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                  {t.cap3Desc}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works Stepper */}
        <section id="how-it-works" className="py-xl px-margin-mobile md:px-lg bg-surface-container-low transition-colors duration-300">
          <div className="max-w-container-max mx-auto">
            <h3 className="font-headline-lg text-headline-lg text-center mb-xl text-on-surface font-bold">
              {t.howItWorksTitle}
            </h3>
            
            <div className="relative flex flex-col md:flex-row justify-between items-start md:items-center gap-lg md:gap-0">
              {/* Connecting Line (Desktop) */}
              <div className="hidden md:block absolute top-6 left-0 right-0 h-0.5 border-t-2 border-dashed border-outline-variant z-0"></div>
              
              {/* Step 1 */}
              <div className="relative z-10 flex flex-row md:flex-col items-center gap-md w-full md:w-1/5 text-left md:text-center group">
                <div className="w-12 h-12 rounded-full bg-primary text-on-primary flex items-center justify-center font-headline-md text-headline-md shrink-0 shadow group-hover:scale-110 transition-transform duration-300">1</div>
                <p className="font-label-md text-label-md text-on-surface font-medium">
                  {t.step1}
                </p>
              </div>

              {/* Step 2 */}
              <div className="relative z-10 flex flex-row md:flex-col items-center gap-md w-full md:w-1/5 text-left md:text-center group">
                <div className="w-12 h-12 rounded-full bg-surface-container-highest border-2 border-primary text-primary flex items-center justify-center font-headline-md text-headline-md shrink-0 shadow group-hover:scale-110 transition-transform duration-300">2</div>
                <p className="font-label-md text-label-md text-on-surface font-medium">
                  {t.step2}
                </p>
              </div>

              {/* Step 3 */}
              <div className="relative z-10 flex flex-row md:flex-col items-center gap-md w-full md:w-1/5 text-left md:text-center group">
                <div className="w-12 h-12 rounded-full bg-surface-container-highest border-2 border-primary text-primary flex items-center justify-center font-headline-md text-headline-md shrink-0 shadow group-hover:scale-110 transition-transform duration-300">3</div>
                <p className="font-label-md text-label-md text-on-surface font-medium">
                  {t.step3}
                </p>
              </div>

              {/* Step 4 */}
              <div className="relative z-10 flex flex-row md:flex-col items-center gap-md w-full md:w-1/5 text-left md:text-center group">
                <div className="w-12 h-12 rounded-full bg-surface-container-highest border-2 border-primary text-primary flex items-center justify-center font-headline-md text-headline-md shrink-0 shadow group-hover:scale-110 transition-transform duration-300">4</div>
                <p className="font-label-md text-label-md text-on-surface font-medium">
                  {t.step4}
                </p>
              </div>

              {/* Step 5 */}
              <div className="relative z-10 flex flex-row md:flex-col items-center gap-md w-full md:w-1/5 text-left md:text-center group">
                <div className="w-12 h-12 rounded-full bg-custom-green text-white flex items-center justify-center font-headline-md text-headline-md shrink-0 shadow group-hover:scale-110 transition-transform duration-300">
                  <span className="material-symbols-outlined select-none" data-icon="check">check</span>
                </div>
                <p className="font-label-md text-label-md text-on-surface font-medium">
                  {t.step5}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Participating Departments */}
        <section id="deployments" className="py-xl px-margin-mobile md:px-lg bg-surface transition-colors duration-300">
          <div className="max-w-container-max mx-auto">
            <h3 className="font-headline-lg text-headline-lg mb-lg text-on-surface font-bold">
              {t.deploymentsTitle}
            </h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-md">
              {/* Dept 1 */}
              <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-md flex flex-col gap-sm shadow-sm hover:-translate-y-1 hover:shadow-md transition-all duration-300">
                <div className="flex justify-between items-start">
                  <span className="material-symbols-outlined text-[32px] text-secondary select-none" data-icon="local_police">local_police</span>
                  <span className="bg-primary-container text-on-primary-container px-2 py-1 rounded-full font-label-sm text-label-sm font-semibold">
                    {t.deploy1Status}
                  </span>
                </div>
                <h4 className="font-headline-md text-headline-md text-on-surface mt-sm font-semibold">
                  {t.deploy1}
                </h4>
              </div>

              {/* Dept 2 */}
              <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-md flex flex-col gap-sm shadow-sm hover:-translate-y-1 hover:shadow-md transition-all duration-300">
                <div className="flex justify-between items-start">
                  <span className="material-symbols-outlined text-[32px] text-secondary select-none" data-icon="local_hospital">local_hospital</span>
                  <span className="bg-primary-container text-on-primary-container px-2 py-1 rounded-full font-label-sm text-label-sm font-semibold">
                    {t.deploy2Status}
                  </span>
                </div>
                <h4 className="font-headline-md text-headline-md text-on-surface mt-sm font-semibold">
                  {t.deploy2}
                </h4>
              </div>

              {/* Dept 3 */}
              <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-md flex flex-col gap-sm shadow-sm hover:-translate-y-1 hover:shadow-md transition-all duration-300">
                <div className="flex justify-between items-start">
                  <span className="material-symbols-outlined text-[32px] text-secondary select-none" data-icon="account_balance">account_balance</span>
                  <span className="bg-saffron text-white px-2 py-1 rounded-full font-label-sm text-label-sm font-semibold">
                    {t.deploy3Status}
                  </span>
                </div>
                <h4 className="font-headline-md text-headline-md text-on-surface mt-sm font-semibold">
                  {t.deploy3}
                </h4>
              </div>

              {/* Dept 4 */}
              <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-md flex flex-col gap-sm shadow-sm hover:-translate-y-1 hover:shadow-md transition-all duration-300">
                <div className="flex justify-between items-start">
                  <span className="material-symbols-outlined text-[32px] text-secondary select-none" data-icon="school">school</span>
                  <span className="bg-primary-container text-on-primary-container px-2 py-1 rounded-full font-label-sm text-label-sm font-semibold">
                    {t.deploy4Status}
                  </span>
                </div>
                <h4 className="font-headline-md text-headline-md text-on-surface mt-sm font-semibold">
                  {t.deploy4}
                </h4>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer id="footer" className="bg-surface-container-highest dark:bg-inverse-surface border-t border-outline-variant mt-auto transition-colors duration-300">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-lg w-full px-lg py-xl max-w-container-max mx-auto">
          <div className="flex flex-col gap-sm">
            <div className="font-headline-sm text-headline-sm font-bold text-on-surface dark:text-inverse-on-surface">
              GodSign
            </div>
            <p className="font-label-sm text-label-sm text-on-surface-variant">
              {t.footerDesc}
            </p>
            <p className="font-label-sm text-label-sm text-on-surface-variant mt-xs">
              {t.footerSub}
            </p>
          </div>
          
          <div className="flex flex-col gap-sm">
            <h4 className="font-label-md text-label-md text-on-surface font-bold">
              {t.linksTitle}
            </h4>
            <a 
              className="font-body-md text-body-md text-on-surface-variant hover:text-primary transition-colors focus:outline-none focus:underline" 
              href="https://socialjustice.gov.in" 
              target="_blank" 
              rel="noopener noreferrer"
            >
              {t.link1}
            </a>
            <a 
              className="font-body-md text-body-md text-on-surface-variant hover:text-primary transition-colors focus:outline-none focus:underline" 
              href="https://www.digitalindia.gov.in" 
              target="_blank" 
              rel="noopener noreferrer"
            >
              {t.link2}
            </a>
          </div>

          <div className="flex flex-col gap-sm">
            <h4 className="font-label-md text-label-md text-on-surface font-bold">
              {t.resTitle}
            </h4>
            <a className="font-body-md text-body-md text-on-surface-variant hover:text-primary transition-colors focus:outline-none focus:underline" href="#">
              {t.res1}
            </a>
            <a className="font-body-md text-body-md text-on-surface-variant hover:text-primary transition-colors focus:outline-none focus:underline" href="#">
              {t.res2}
            </a>
            <a className="font-body-md text-body-md text-on-surface-variant hover:text-primary transition-colors focus:outline-none focus:underline" href="#">
              {t.res3}
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
