import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import CameraView from '../components/CameraView';
import LanguageToggle from '../components/LanguageToggle';
import PortalSidebar from '../components/PortalSidebar';
import useSignRecognition from '../hooks/useSignRecognition';

const translations = {
  en: {
    title: 'Live Translation',
    subtitle: 'Spell words with the Indian Sign Language alphabet',
    camera: {
      feed: 'Live camera',
      starting: 'Starting the camera…',
      off: 'The camera is off. Start it to begin signing.',
      loadingModel: 'Loading hand tracking…',
    },
    start: 'Start camera',
    stop: 'Stop camera',
    detected: 'Letter',
    status: {
      no_hand: 'Show your hands to the camera',
      unknown: 'Sign not recognised yet. Adjust your hands.',
      match: 'Hold still to add this letter',
    },
    oneHandSeen: 'Only one hand is visible. For a two-handed letter, move your hands apart, then together.',
    ambiguous: (a, b) => `Could be ${a} or ${b}. Make the sign clearer.`,
    match: 'match',
    text: 'Your text',
    placeholder: 'Letters appear here as you sign',
    space: 'Space',
    undo: 'Delete last',
    clear: 'Clear',
    copy: 'Copy',
    copied: 'Copied',
    copyFailed: 'Copy failed',
    speak: 'Read aloud',
    setup: 'Letters not recognised? Record your own signs',
    help: 'How to sign',
    tips: [
      'Hold each letter still for about a second.',
      'Show both hands apart first, then bring them together. This helps the camera see both.',
      'Most ISL letters need both hands. Only C, I, L, O, U and V use one.',
      'For a double letter, relax your hands briefly, then sign it again.',
    ],
    privacy: 'Your video stays on this device. Nothing is recorded or uploaded.',
  },
  hi: {
    title: 'लाइव अनुवाद',
    subtitle: 'भारतीय सांकेतिक भाषा की वर्णमाला से शब्द लिखें',
    camera: {
      feed: 'लाइव कैमरा',
      starting: 'कैमरा शुरू हो रहा है…',
      off: 'कैमरा बंद है। संकेत शुरू करने के लिए इसे चालू करें।',
      loadingModel: 'हाथ की पहचान लोड हो रही है…',
    },
    start: 'कैमरा चालू करें',
    stop: 'कैमरा बंद करें',
    detected: 'अक्षर',
    status: {
      no_hand: 'अपने हाथ कैमरे को दिखाएं',
      unknown: 'संकेत अभी पहचाना नहीं गया। हाथ ठीक करें।',
      match: 'यह अक्षर जोड़ने के लिए स्थिर रखें',
    },
    oneHandSeen: 'केवल एक हाथ दिख रहा है। दो हाथ वाले अक्षर के लिए हाथ अलग करें, फिर पास लाएं।',
    ambiguous: (a, b) => `यह ${a} या ${b} हो सकता है। संकेत और स्पष्ट करें।`,
    match: 'मिलान',
    text: 'आपका टेक्स्ट',
    placeholder: 'संकेत करने पर अक्षर यहाँ दिखेंगे',
    space: 'स्पेस',
    undo: 'पिछला हटाएं',
    clear: 'सब हटाएं',
    copy: 'कॉपी करें',
    copied: 'कॉपी हो गया',
    copyFailed: 'कॉपी नहीं हुआ',
    speak: 'पढ़कर सुनाएं',
    setup: 'अक्षर पहचाने नहीं जा रहे? अपने संकेत रिकॉर्ड करें',
    help: 'संकेत कैसे करें',
    tips: [
      'हर अक्षर को लगभग एक सेकंड स्थिर रखें।',
      'पहले दोनों हाथ अलग-अलग दिखाएं, फिर पास लाएं। इससे कैमरा दोनों हाथ देख पाता है।',
      'ज़्यादातर ISL अक्षरों में दोनों हाथ लगते हैं। केवल C, I, L, O, U और V में एक हाथ लगता है।',
      'एक ही अक्षर दो बार लिखने के लिए हाथ थोड़ा ढीला करें, फिर दोबारा संकेत करें।',
    ],
    privacy: 'आपका वीडियो इसी डिवाइस पर रहता है। कुछ भी रिकॉर्ड या अपलोड नहीं होता।',
  },
};

const buttonClass =
  'flex items-center justify-center gap-xs px-md py-sm rounded-lg border border-outline-variant bg-white text-on-surface font-label-md text-label-md hover:bg-surface-container-low disabled:opacity-40 disabled:cursor-not-allowed transition-colors';

export default function LiveTranslationPage() {
  const [lang, setLang] = useState('en');
  const [text, setText] = useState('');
  const [copyState, setCopyState] = useState('copy');
  const t = translations[lang];

  const addLetter = useCallback((letter) => setText((current) => current + letter), []);
  const camera = useSignRecognition({ onLetter: addLetter });
  const { cameraActive, cameraLoading, hands, detection, holdProgress, startCamera, stopCamera } = camera;

  const showLetter = detection.status === 'match' || detection.status === 'ambiguous';
  const statusText =
    detection.status === 'ambiguous'
      ? t.ambiguous(detection.letter, detection.runnerUp)
      : detection.status === 'unknown' && hands.length === 1
        ? t.oneHandSeen
        : t.status[detection.status];

  useEffect(() => {
    if (copyState === 'copy') return undefined;
    const timer = setTimeout(() => setCopyState('copy'), 2000);
    return () => clearTimeout(timer);
  }, [copyState]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text.trim());
      setCopyState('copied');
    } catch {
      setCopyState('copyFailed');
    }
  };

  const handleSpeak = () => {
    const speech = new SpeechSynthesisUtterance(text.trim().toLowerCase());
    speech.lang = 'en-IN';
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(speech);
  };

  const isEmpty = text.trim() === '';

  return (
    <div className="bg-[#EAF3FC] font-body-md text-on-surface min-h-screen">
      <PortalSidebar active="live" lang={lang} />

      <div className="ml-16 lg:ml-64">
        <header className="bg-surface border-b border-outline-variant flex justify-between items-center gap-md px-lg py-sm min-h-16">
          <div>
            <h1 className="font-headline-md text-headline-md font-bold text-navy">{t.title}</h1>
            <p className="font-label-sm text-label-sm text-on-surface-variant">{t.subtitle}</p>
          </div>
          <LanguageToggle lang={lang} onChange={setLang} />
        </header>

        <main className="max-w-[1200px] mx-auto p-lg grid grid-cols-1 xl:grid-cols-5 gap-lg items-start">
          <section className="xl:col-span-3 flex flex-col gap-md">
            <div className="aspect-[4/3] w-full">
              <CameraView camera={camera} labels={t.camera} lang={lang} />
            </div>
            <div className="flex items-center gap-md">
              <button
                type="button"
                onClick={cameraActive || cameraLoading ? stopCamera : startCamera}
                className={`shrink-0 flex items-center gap-xs px-lg py-sm rounded-lg text-white font-label-md text-label-md font-semibold transition-colors ${
                  cameraActive || cameraLoading ? 'bg-[#BA1A1A] hover:bg-red-800' : 'bg-primary hover:bg-primary-container'
                }`}
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  {cameraActive || cameraLoading ? 'stop_circle' : 'videocam'}
                </span>
                {cameraActive || cameraLoading ? t.stop : t.start}
              </button>
              <p className="text-sm text-on-surface-variant">{t.privacy}</p>
            </div>
          </section>

          <section className="xl:col-span-2 flex flex-col gap-md">
            <div className="bg-white rounded-xl border border-[#D1E4F8] p-md flex items-center gap-md">
              <div
                aria-label={t.detected}
                className="w-20 h-20 shrink-0 rounded-lg bg-[#EAF3FC] flex items-center justify-center text-5xl font-bold text-navy"
              >
                {showLetter ? detection.letter : '–'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-label-md text-label-md font-semibold">
                  {cameraActive ? statusText : t.camera.off}
                </p>
                {showLetter && (
                  <p className="text-sm text-on-surface-variant">
                    {detection.score}% {t.match}
                  </p>
                )}
                <div className="mt-sm h-2 rounded-full bg-surface-container-high overflow-hidden">
                  <div className="h-full bg-custom-green" style={{ width: `${holdProgress}%` }} />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-[#D1E4F8] p-md flex flex-col gap-md">
              <h2 className="font-label-md text-label-md font-bold text-navy">{t.text}</h2>
              <p
                aria-live="polite"
                className={`min-h-24 rounded-lg bg-surface-container-low p-md whitespace-pre-wrap break-words ${
                  text ? 'text-2xl font-semibold tracking-wide' : 'text-on-surface-variant'
                }`}
              >
                {text || t.placeholder}
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-sm">
                <button type="button" className={buttonClass} onClick={() => setText((s) => `${s} `)} disabled={isEmpty || text.endsWith(' ')}>
                  {t.space}
                </button>
                <button type="button" className={buttonClass} onClick={() => setText((s) => s.slice(0, -1))} disabled={!text}>
                  {t.undo}
                </button>
                <button type="button" className={buttonClass} onClick={() => setText('')} disabled={!text}>
                  {t.clear}
                </button>
                <button type="button" className={buttonClass} onClick={handleCopy} disabled={isEmpty}>
                  {t[copyState]}
                </button>
                <button type="button" className={buttonClass} onClick={handleSpeak} disabled={isEmpty || !window.speechSynthesis}>
                  {t.speak}
                </button>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-[#D1E4F8] p-md">
              <h2 className="font-label-md text-label-md font-bold text-navy mb-sm">{t.help}</h2>
              <ul className="list-disc pl-5 space-y-1 text-sm text-on-surface-variant">
                {t.tips.map((tip) => (
                  <li key={tip}>{tip}</li>
                ))}
              </ul>
              <Link to="/my-signs" className="inline-block mt-md text-primary font-semibold hover:underline">
                {t.setup}
              </Link>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
