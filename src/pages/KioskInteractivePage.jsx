import { useCallback, useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { socket, TABLET_ID } from '../utils/socketClient';
import { MESSAGES } from '../data/messages';
import { getVideoUrl } from '../utils/signVideos';

const CAPTION_ONLY_MS = 5000; // how long the text stays if the video cannot play

const translations = {
  en: {
    stationLabel: "Kolar Road Police Station — Counter 2",
    tapHint: "Tap anywhere to replay",
    movingText: "Moving on in"
  },
  hi: {
    stationLabel: "कोलार रोड पुलिस थाना — काउंटर 2",
    tapHint: "पुनः देखने के लिए कहीं भी टैप करें",
    movingText: "आगे बढ़ रहे हैं"
  }
};

export default function KioskInteractivePage() {
  const location = useLocation();
  const messageId = location.state?.phraseId in MESSAGES ? location.state.phraseId : 'help';
  const serviceName = location.state?.serviceName || null;
  const serviceNameHi = location.state?.serviceNameHi || null;
  const selectedLang = location.state?.selectedLang || 'hi';
  const source = location.state?.source || 'citizen';

  const [lang, setLang] = useState(selectedLang === 'en' ? 'en' : 'hi');
  const [progress, setProgress] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(null);
  const [videoFailed, setVideoFailed] = useState(false);
  const videoRef = useRef(null);
  const langRef = useRef(lang);
  
  const navigate = useNavigate();
  const t = translations[lang];

  useEffect(() => {
    langRef.current = lang;
  }, [lang]);

  useEffect(() => {
    const handleReceivePhrase = (phrase) => {
      if (phrase?.tabletId !== TABLET_ID || !phrase.phraseId || !phrase.textEn || !phrase.textHi) return;

      navigate('/kiosk-interactive', {
        state: {
          serviceName: phrase.textEn,
          serviceNameHi: phrase.textHi,
          selectedLang: langRef.current,
          source: 'operator',
          phraseId: phrase.phraseId,
        },
      });
    };

    // Rejoin the counter's room, so staff can send another message while one is playing
    const joinCounter = () => socket.emit('kiosk_join', { tabletId: TABLET_ID });

    socket.on('connect', joinCounter);
    socket.on('receive_phrase', handleReceivePhrase);
    if (socket.connected) joinCounter();
    else socket.connect();

    return () => {
      socket.off('connect', joinCounter);
      socket.off('receive_phrase', handleReceivePhrase);
    };
  }, [navigate]);

  // A new message starts from the beginning
  useEffect(() => {
    setProgress(0);
    setSecondsLeft(null);
    setVideoFailed(false);
  }, [location.key]);

  // Citizen requests continue to feedback; operator prompts return to the idle kiosk.
  const handleFinished = useCallback(() => {
    if (serviceName && source !== 'operator') {
      navigate('/kiosk-feedback', { state: { selectedLang: langRef.current } });
    } else {
      navigate('/kiosk-idle');
    }
  }, [navigate, serviceName, source]);

  useEffect(() => {
    if (!videoFailed) return;
    const timer = setTimeout(handleFinished, CAPTION_ONLY_MS);
    return () => clearTimeout(timer);
  }, [videoFailed, handleFinished]);

  const handleTimeUpdate = (event) => {
    const { currentTime, duration } = event.currentTarget;
    if (!duration) return;
    setProgress((currentTime / duration) * 100);
    setSecondsLeft(Math.ceil(duration - currentTime));
  };

  const handleReplay = () => {
    if (!videoRef.current) return;
    videoRef.current.currentTime = 0;
    videoRef.current.play();
  };

  return (
    <div className="bg-[#EAF3FC] min-h-screen flex flex-col items-center justify-center p-md overflow-hidden select-none antialiased font-sans transition-colors duration-300">
      
      {/* Top Label & Controls Area */}
      <div className="w-full max-w-container-max flex justify-between items-center mb-md px-lg select-none">
        <div className="flex items-center gap-sm">
          <span className="material-symbols-outlined text-navy select-none" style={{ fontVariationSettings: "'FILL' 1" }}>
            location_on
          </span>
          <span className="font-label-md text-label-md text-navy font-semibold uppercase tracking-wider">
            {t.stationLabel}
          </span>
        </div>
        
        {/* Language Switcher */}
        <div className="flex bg-surface-container-high rounded-lg p-xs border border-outline-variant/30">
          <button 
            onClick={(e) => { e.stopPropagation(); setLang('en'); }}
            className={`px-sm py-xs rounded font-label-md text-label-md font-bold transition-all ${lang === 'en' ? 'bg-navy text-white shadow-sm' : 'text-on-surface'}`}
          >
            EN
          </button>
          <button 
            onClick={(e) => { e.stopPropagation(); setLang('hi'); }}
            className={`px-sm py-xs rounded font-label-md text-label-md font-bold transition-all ${lang === 'hi' ? 'bg-navy text-white shadow-sm' : 'text-on-surface'}`}
          >
            HI
          </button>
        </div>
      </div>

      {/* Main Kiosk Layout Card */}
      <main 
        onClick={handleReplay}
        className="w-full max-w-container-max flex-grow flex flex-col bg-surface-container-lowest rounded-xl shadow-[0px_4px_12px_rgba(11,61,98,0.08)] border border-[#D1E4F8] overflow-hidden relative group cursor-pointer transition-shadow"
      >
        {/* Video area */}
        <div className="h-[66vh] flex-shrink-0 relative bg-[#EAF3FC] overflow-hidden flex items-center justify-center">
          {videoFailed ? (
            <span className="material-symbols-outlined text-navy" style={{ fontSize: 200 }}>
              {MESSAGES[messageId].icon}
            </span>
          ) : (
            <video
              ref={videoRef}
              key={location.key}
              className="w-full h-full object-contain select-none pointer-events-none"
              autoPlay
              muted
              playsInline
              src={getVideoUrl(messageId)}
              onTimeUpdate={handleTimeUpdate}
              onEnded={handleFinished}
              onError={() => setVideoFailed(true)}
            />
          )}
          
          {/* Subtle Hover Play Circle overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none flex items-end pb-lg px-lg">
            <span className="material-symbols-outlined text-white text-5xl select-none">
              play_circle
            </span>
          </div>

          {/* Top Right ISL active indicator badge */}
          <div className="absolute top-lg right-lg bg-black/40 backdrop-blur-md rounded-full px-md py-sm border border-white/20 flex items-center gap-sm select-none">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
            <span className="text-white font-label-sm text-label-sm font-semibold">ISL</span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="bg-slate-200 h-2 w-full flex-shrink-0">
          <div 
            className="bg-[#2C7BE5] h-full transition-all duration-75"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Captions in both languages */}
        <div className="flex-grow bg-white flex flex-col justify-center items-center p-md text-center relative z-10 select-none">
          <h1 className="text-on-surface mb-sm font-headline-xl font-bold leading-tight select-none">
            {serviceName || MESSAGES[messageId].en}
          </h1>
          <h2 className="text-on-surface-variant font-headline-xl font-semibold leading-tight select-none">
            {serviceNameHi || MESSAGES[messageId].hi}
          </h2>
        </div>

        {/* Replay Overlay & Countdown Indicators */}
        <div className="absolute bottom-lg right-lg flex flex-col items-end gap-sm pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20 select-none">
          <div className="bg-surface-container-lowest border border-[#D1E4F8] shadow-lg rounded-full px-md py-sm flex items-center gap-xs animate-pulse">
            <span className="font-label-md text-label-md text-on-surface-variant font-semibold">
              {t.tapHint}
            </span>
            <span className="material-symbols-outlined text-on-surface-variant text-lg select-none">
              replay
            </span>
          </div>
          <div className="bg-[#2C7BE5] text-white rounded-full px-md py-sm flex items-center gap-xs shadow-md">
            <span className="font-label-sm text-label-sm font-bold">
              {t.movingText} <span className="font-mono text-base ml-1">{secondsLeft ?? ''}</span>
            </span>
          </div>
        </div>

      </main>
    </div>
  );
}
