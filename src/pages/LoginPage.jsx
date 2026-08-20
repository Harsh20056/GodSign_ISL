import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const translations = {
  en: {
    brand: "GodSign",
    portalTitle: "GodSign Staff Portal",
    langToggle: "EN | हिं",
    institution: "Bhopal District Hospital — Reception Desk 2",
    employeeLabel: "Employee ID / Username",
    employeePlaceholder: "e.g. EMP-10294",
    passwordLabel: "Password",
    passwordPlaceholder: "Enter your password",
    forgotPassword: "Forgot Password?",
    signInBtn: "Sign In",
    helperWarning: "Access restricted to authorized department personnel. This is a monitored government terminal.",
    errorInvalid: "Invalid credentials. Please check your Employee ID and password.",
    errorLocked: "Account locked after 5 failed attempts. Contact your admin.",
    errorPending: "Your account is pending approval. Contact IT helpdesk.",
    quickFillTitle: "Quick Fill Mock Credentials",
    quickFillCorrect: "Fill Correct Operator Details",
    quickFillWrong: "Fill Incorrect Details",
    quickFillLocked: "Simulate Account Locked",
    quickFillPending: "Simulate Pending Approval"
  },
  hi: {
    brand: "गॉडसाइन",
    portalTitle: "गॉडसाइन कर्मचारी पोर्टल",
    langToggle: "हिं | EN",
    institution: "भोपाल जिला अस्पताल — स्वागत कक्ष 2",
    employeeLabel: "कर्मचारी आईडी / उपयोगकर्ता नाम",
    employeePlaceholder: "उदा. EMP-10294",
    passwordLabel: "पासवर्ड",
    passwordPlaceholder: "अपना पासवर्ड दर्ज करें",
    forgotPassword: "पासवर्ड भूल गए?",
    signInBtn: "साइन इन करें",
    helperWarning: "केवल अधिकृत विभाग कर्मियों तक पहुंच सीमित है। यह एक निगरानी युक्त सरकारी टर्मिनल है।",
    errorInvalid: "अमान्य क्रेडेंशियल। कृपया अपनी कर्मचारी आईडी और पासवर्ड जांचें।",
    errorLocked: "5 असफल प्रयासों के बाद खाता लॉक हो गया। अपने व्यवस्थापक से संपर्क करें।",
    errorPending: "आपका खाता अनुमोदन के लिए लंबित है। आईटी हेल्पडेस्क से संपर्क करें।",
    quickFillTitle: "मॉक क्रेडेंशियल भरें",
    quickFillCorrect: "सही ऑपरेटर क्रेडेंशियल भरें",
    quickFillWrong: "गलत क्रेडेंशियल भरें",
    quickFillLocked: "खाता लॉक होने का अनुकरण करें",
    quickFillPending: "पेंडिंग अनुमोदन का अनुकरण करें"
  }
};

export default function LoginPage() {
  const [lang, setLang] = useState('en');
  const [showPassword, setShowPassword] = useState(false);
  const [employeeId, setEmployeeId] = useState('');
  const [password, setPassword] = useState('');
  
  // State variables for banners
  const [activeAlert, setActiveAlert] = useState(null); // 'invalid', 'locked', 'pending', or null

  const navigate = useNavigate();
  const t = translations[lang];

  const toggleLanguage = () => {
    setLang(prev => prev === 'en' ? 'hi' : 'en');
  };

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    
    // Correct mock credentials
    if (employeeId === 'EMP-10294' && password === 'password123') {
      setActiveAlert(null);
      // Successful login -> route to dashboard
      navigate('/dashboard');
    } else {
      setActiveAlert('invalid');
    }
  };

  const handleQuickFill = (type) => {
    if (type === 'correct') {
      setEmployeeId('EMP-10294');
      setPassword('password123');
      setActiveAlert(null);
    } else if (type === 'wrong') {
      setEmployeeId('EMP-WRONG');
      setPassword('wrongpass');
      setActiveAlert('invalid');
    } else if (type === 'locked') {
      setEmployeeId('EMP-LOCKED');
      setPassword('lockpass');
      setActiveAlert('locked');
    } else if (type === 'pending') {
      setEmployeeId('EMP-PENDING');
      setPassword('pendingpass');
      setActiveAlert('pending');
    }
  };

  return (
    <div className="bg-surface-container-low min-h-screen flex flex-col font-body-md text-on-surface antialiased transition-colors duration-300">
      {/* Slim Header */}
      <header className="w-full bg-surface-container-lowest border-b border-outline-variant py-md px-lg flex items-center justify-center sticky top-0 z-50 transition-colors duration-300">
        <div 
          onClick={() => navigate('/')}
          className="flex items-center gap-sm cursor-pointer select-none hover:opacity-85 transition-opacity"
        >
          <span className="material-symbols-outlined text-primary text-[32px] select-none" style={{ fontVariationSettings: "'FILL' 1" }}>
            sign_language
          </span>
          <span className="font-headline-md text-headline-md text-on-secondary-fixed-variant font-bold tracking-tight">
            {t.brand}
          </span>
        </div>
      </header>

      {/* Main Canvas */}
      <main className="flex-1 w-full flex flex-col items-center justify-center px-margin-mobile md:px-lg py-xl gap-md">
        
        {/* Login Container */}
        <div className="w-full max-w-[480px] flex flex-col gap-md">
          
          {/* Language Toggle */}
          <div className="flex justify-between items-center">
            <button 
              onClick={() => navigate('/')}
              className="text-primary hover:text-primary-container font-label-md text-label-md flex items-center gap-xs cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px] select-none">arrow_back</span>
              Home
            </button>
            <button 
              onClick={toggleLanguage}
              className="font-label-md text-label-md text-primary bg-secondary-container px-sm py-xs rounded hover:bg-outline-variant active:scale-95 transition-all cursor-pointer font-semibold"
            >
              {t.langToggle}
            </button>
          </div>

          {/* State Banners */}
          {activeAlert && (
            <div className="flex flex-col gap-sm animate-fadeIn">
              {activeAlert === 'invalid' && (
                <div className="bg-error-container border border-error rounded-lg p-md flex items-start gap-sm">
                  <span className="material-symbols-outlined text-error mt-[2px] text-[20px] select-none" style={{ fontVariationSettings: "'FILL' 1" }}>
                    error
                  </span>
                  <p className="font-label-md text-label-md text-on-error-container leading-relaxed">
                    {t.errorInvalid}
                  </p>
                </div>
              )}
              {activeAlert === 'locked' && (
                <div className="bg-saffron/10 border border-saffron rounded-lg p-md flex items-start gap-sm">
                  <span className="material-symbols-outlined text-saffron mt-[2px] text-[20px] select-none" style={{ fontVariationSettings: "'FILL' 1" }}>
                    warning
                  </span>
                  <p className="font-label-md text-label-md text-navy leading-relaxed font-medium">
                    {t.errorLocked}
                  </p>
                </div>
              )}
              {activeAlert === 'pending' && (
                <div className="bg-surface-variant border border-outline rounded-lg p-md flex items-start gap-sm">
                  <span className="material-symbols-outlined text-on-surface-variant mt-[2px] text-[20px] select-none" style={{ fontVariationSettings: "'FILL' 1" }}>
                    info
                  </span>
                  <p className="font-label-md text-label-md text-on-surface-variant leading-relaxed">
                    {t.errorPending}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Login Card */}
          <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-xl flex flex-col gap-xl shadow-sm hover:shadow-md transition-shadow duration-300">
            {/* Card Header */}
            <div className="flex flex-col items-center text-center gap-md">
              <div className="w-[40px] h-[40px] bg-surface-container-high rounded-full flex items-center justify-center border border-outline-variant select-none">
                <span className="material-symbols-outlined text-on-surface-variant">account_balance</span>
              </div>
              <h1 className="font-headline-md text-headline-md text-on-secondary-fixed-variant uppercase tracking-wide font-bold">
                {t.portalTitle}
              </h1>
            </div>

            {/* Institution Badge (Locked) */}
            <div className="bg-surface border border-outline-variant rounded-lg p-md flex items-center gap-sm cursor-not-allowed opacity-80 select-none">
              <span className="material-symbols-outlined text-outline text-[20px]">location_on</span>
              <span className="font-label-sm text-label-sm text-on-surface-variant flex-1 truncate">
                {t.institution}
              </span>
              <span className="material-symbols-outlined text-outline text-[20px]">lock</span>
            </div>

            {/* Login Form */}
            <form onSubmit={handleLoginSubmit} className="flex flex-col gap-lg">
              <div className="flex flex-col gap-md">
                
                {/* Employee ID Input */}
                <div className="flex flex-col gap-xs">
                  <label className="font-label-md text-label-md text-on-surface font-semibold" htmlFor="employee_id">
                    {t.employeeLabel}
                  </label>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-md top-1/2 -translate-y-1/2 text-outline text-[20px] select-none">
                      badge
                    </span>
                    <input 
                      className="w-full bg-background border border-outline-variant rounded-lg pl-[44px] pr-md py-[10px] font-body-md text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none placeholder-outline/70 transition-colors" 
                      id="employee_id" 
                      name="employee_id" 
                      value={employeeId}
                      onChange={(e) => setEmployeeId(e.target.value)}
                      placeholder={t.employeePlaceholder} 
                      required 
                      type="text"
                    />
                  </div>
                </div>

                {/* Password Input */}
                <div className="flex flex-col gap-xs">
                  <div className="flex justify-between items-center">
                    <label className="font-label-md text-label-md text-on-surface font-semibold" htmlFor="password">
                      {t.passwordLabel}
                    </label>
                    <a 
                      onClick={(e) => { e.preventDefault(); alert("Redirecting to password recovery. Please contact IT support at helpdesk@godsign.gov.in"); }}
                      className="font-label-sm text-label-sm text-primary hover:underline cursor-pointer select-none"
                    >
                      {t.forgotPassword}
                    </a>
                  </div>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-md top-1/2 -translate-y-1/2 text-outline text-[20px] select-none">
                      key
                    </span>
                    <input 
                      className="w-full bg-background border border-outline-variant rounded-lg pl-[44px] pr-[44px] py-[10px] font-body-md text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none placeholder-outline/70 transition-colors" 
                      id="password" 
                      name="password" 
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={t.passwordPlaceholder} 
                      required 
                      type={showPassword ? "text" : "password"}
                    />
                    <button 
                      onClick={() => setShowPassword(prev => !prev)}
                      aria-label="Toggle password visibility" 
                      className="absolute right-md top-1/2 -translate-y-1/2 text-outline hover:text-on-surface transition-colors focus:outline-none cursor-pointer flex items-center justify-center" 
                      type="button"
                    >
                      <span className="material-symbols-outlined text-[20px] select-none">
                        {showPassword ? "visibility_off" : "visibility"}
                      </span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-col gap-md pt-sm">
                <button 
                  className="w-full bg-primary text-on-primary font-label-md text-label-md py-[12px] px-lg rounded-lg hover:bg-primary-container active:scale-95 transition-all shadow hover:shadow-md cursor-pointer font-bold" 
                  type="submit"
                >
                  {t.signInBtn}
                </button>
              </div>
            </form>

            {/* Helper Text */}
            <div className="border-t border-outline-variant pt-md select-none">
              <p className="font-label-sm text-label-sm text-outline text-center leading-relaxed">
                {t.helperWarning}
              </p>
            </div>
          </div>

          {/* Quick-Fill Helpers panel for testing/dev validation */}
          <div className="bg-surface-container-lowest border border-dashed border-outline-variant rounded-lg p-md flex flex-col gap-sm">
            <h3 className="font-label-md text-label-md font-bold text-navy select-none flex items-center gap-xs">
              <span className="material-symbols-outlined text-[16px] text-primary">terminal</span>
              {t.quickFillTitle}
            </h3>
            <div className="grid grid-cols-2 gap-sm">
              <button 
                onClick={() => handleQuickFill('correct')}
                className="bg-primary/10 text-primary hover:bg-primary/20 text-xs font-semibold py-xs px-sm rounded border border-primary/20 cursor-pointer text-left truncate"
              >
                ✓ {t.quickFillCorrect}
              </button>
              <button 
                onClick={() => handleQuickFill('wrong')}
                className="bg-error/10 text-error hover:bg-error/20 text-xs font-semibold py-xs px-sm rounded border border-error/20 cursor-pointer text-left truncate"
              >
                ✗ {t.quickFillWrong}
              </button>
              <button 
                onClick={() => handleQuickFill('locked')}
                className="bg-saffron/10 text-saffron hover:bg-saffron/20 text-xs font-semibold py-xs px-sm rounded border border-saffron/20 cursor-pointer text-left truncate"
              >
                ⚠ {t.quickFillLocked}
              </button>
              <button 
                onClick={() => handleQuickFill('pending')}
                className="bg-surface-variant text-on-surface-variant hover:bg-outline-variant/30 text-xs font-semibold py-xs px-sm rounded border border-outline/20 cursor-pointer text-left truncate"
              >
                ℹ {t.quickFillPending}
              </button>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}
