import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import CameraView from '../components/CameraView';
import LanguageToggle from '../components/LanguageToggle';
import LetterPicker from '../components/LetterPicker';
import PortalSidebar from '../components/PortalSidebar';
import SignExample from '../components/SignExample';
import { useAuth } from '../context/AuthContext';
import useSignRecognition, { REFERENCE_SIGNS } from '../hooks/useSignRecognition';
import { checkRecording, loadMySigns, saveMySigns } from '../utils/mySigns';

const COUNTDOWN_SECONDS = 4; // time to look at the shape and get into position
const RECORDING_MS = 2000;

const translations = {
  en: {
    title: 'My signs',
    subtitle: 'Record each letter once so the app knows your hands',
    camera: {
      feed: 'Live camera',
      starting: 'Starting the camera…',
      off: 'Start the camera, then start recording.',
      loadingModel: 'Loading hand tracking…',
    },
    startCamera: 'Start camera',
    stopCamera: 'Stop camera',
    record: (letter) => `Record from ${letter}`,
    pause: 'Pause',
    ready: 'Copy the photo. After you press record, letters follow one after another.',
    countdown: (letter, n) => `Get ready for ${letter}: ${n}`,
    recording: (letter) => `Hold ${letter} and move your hands slightly…`,
    done: 'All letters are recorded.',
    problems: {
      no_hands: () => 'No hands were seen. Keep them fully in view, then record again.',
      needs_two_hands: () => 'The camera saw only one hand. Show your hands apart, then bring them together, and record again.',
      needs_one_hand: () => 'This letter uses only one hand. Record it again.',
      looks_different: (letter, other) => `That looked more like ${other} than ${letter}. Compare it with the shape, then record again.`,
      not_saved: () => 'This browser could not save the recording. Free some space, then record again.',
    },
    letter: (letter) => `Letter ${letter}`,
    twoHands: 'Use both hands',
    oneHand: 'Use one hand',
    letters: 'Letters',
    recorded: (count) => `${count} of 26 letters recorded. Choose a letter to record it again.`,
    clear: 'Delete my recordings',
    confirmClear: 'Delete all your recorded letters? This cannot be undone.',
    privacy: 'Only hand positions are saved, in this browser. No video is recorded.',
    back: 'Go to Live Translation',
  },
  hi: {
    title: 'मेरे संकेत',
    subtitle: 'हर अक्षर एक बार रिकॉर्ड करें ताकि ऐप आपके हाथ पहचान सके',
    camera: {
      feed: 'लाइव कैमरा',
      starting: 'कैमरा शुरू हो रहा है…',
      off: 'कैमरा चालू करें, फिर रिकॉर्डिंग शुरू करें।',
      loadingModel: 'हाथ की पहचान लोड हो रही है…',
    },
    startCamera: 'कैमरा चालू करें',
    stopCamera: 'कैमरा बंद करें',
    record: (letter) => `${letter} से रिकॉर्ड करें`,
    pause: 'रोकें',
    ready: 'आकार की नकल करें। रिकॉर्ड दबाने के बाद अक्षर एक-एक करके आते रहेंगे।',
    countdown: (letter, n) => `${letter} के लिए तैयार हों: ${n}`,
    recording: (letter) => `${letter} बनाए रखें और हाथ थोड़ा हिलाएं…`,
    done: 'सभी अक्षर रिकॉर्ड हो गए।',
    problems: {
      no_hands: () => 'हाथ नहीं दिखे। उन्हें पूरा कैमरे में रखें, फिर दोबारा रिकॉर्ड करें।',
      needs_two_hands: () => 'कैमरे को केवल एक हाथ दिखा। हाथ अलग दिखाएं, फिर पास लाएं और दोबारा रिकॉर्ड करें।',
      needs_one_hand: () => 'इस अक्षर में केवल एक हाथ लगता है। दोबारा रिकॉर्ड करें।',
      looks_different: (letter, other) => `यह ${letter} से ज़्यादा ${other} जैसा लगा। आकार से मिलाएं, फिर दोबारा रिकॉर्ड करें।`,
      not_saved: () => 'यह ब्राउज़र रिकॉर्डिंग सेव नहीं कर सका। जगह खाली करें, फिर दोबारा रिकॉर्ड करें।',
    },
    letter: (letter) => `अक्षर ${letter}`,
    twoHands: 'दोनों हाथों का उपयोग करें',
    oneHand: 'एक हाथ का उपयोग करें',
    letters: 'अक्षर',
    recorded: (count) => `26 में से ${count} अक्षर रिकॉर्ड हुए। दोबारा रिकॉर्ड करने के लिए अक्षर चुनें।`,
    clear: 'मेरी रिकॉर्डिंग हटाएं',
    confirmClear: 'अपने सभी रिकॉर्ड किए अक्षर हटाएं? इसे वापस नहीं लाया जा सकता।',
    privacy: 'केवल हाथों की स्थिति इसी ब्राउज़र में सेव होती है। कोई वीडियो रिकॉर्ड नहीं होता।',
    back: 'लाइव अनुवाद पर जाएं',
  },
};

export default function MySignsPage() {
  const { user } = useAuth();
  const [lang, setLang] = useState('en');
  const [examples, setExamples] = useState(() => loadMySigns(user?.id));
  const [letter, setLetter] = useState(
    () => REFERENCE_SIGNS.find((sign) => !examples.some((e) => e.letter === sign.letter))?.letter ?? 'A'
  );
  // idle → countdown → recording → next letter's countdown, until a problem or the end
  const [phase, setPhase] = useState('idle');
  const [secondsLeft, setSecondsLeft] = useState(COUNTDOWN_SECONDS);
  const [problem, setProblem] = useState(null);
  const framesRef = useRef([]);
  const t = translations[lang];

  const collectFrame = useCallback((hands) => framesRef.current.push(hands), []);
  const camera = useSignRecognition({ onFrame: phase === 'recording' ? collectFrame : undefined });
  const { cameraActive, cameraLoading, startCamera, stopCamera } = camera;

  const sign = REFERENCE_SIGNS.find((item) => item.letter === letter);
  const recorded = new Set(examples.map((example) => example.letter));
  const allDone = recorded.size === REFERENCE_SIGNS.length;
  const cameraOn = cameraActive || cameraLoading;

  const begin = () => {
    setProblem(null);
    setSecondsLeft(COUNTDOWN_SECONDS);
    setPhase('countdown');
  };

  const choose = (nextLetter) => {
    setPhase('idle');
    setProblem(null);
    setLetter(nextLetter);
  };

  const finishRecording = () => {
    const result = checkRecording(framesRef.current, sign, REFERENCE_SIGNS);
    if (result.status !== 'ok') {
      setProblem(result);
      setPhase('idle');
      return;
    }

    const updated = [...examples.filter((example) => example.letter !== letter), ...result.examples];
    if (!saveMySigns(user?.id, updated)) {
      setProblem({ status: 'not_saved' });
      setPhase('idle');
      return;
    }
    setExamples(updated);

    const index = REFERENCE_SIGNS.indexOf(sign);
    const next = REFERENCE_SIGNS.slice(index + 1).find(
      (item) => !updated.some((example) => example.letter === item.letter)
    );
    if (next) {
      setLetter(next.letter);
      begin();
    } else {
      setPhase('idle');
    }
  };

  const finishRef = useRef(finishRecording);
  useEffect(() => {
    finishRef.current = finishRecording;
  });

  useEffect(() => {
    if (phase !== 'countdown') return undefined;
    const timer = setTimeout(() => {
      if (secondsLeft > 1) {
        setSecondsLeft(secondsLeft - 1);
      } else {
        framesRef.current = [];
        setPhase('recording');
      }
    }, 1000);
    return () => clearTimeout(timer);
  }, [phase, secondsLeft, letter]);

  useEffect(() => {
    if (phase !== 'recording') return undefined;
    const timer = setTimeout(() => finishRef.current(), RECORDING_MS);
    return () => clearTimeout(timer);
  }, [phase]);

  const handleCameraButton = () => {
    setPhase('idle');
    if (cameraOn) stopCamera();
    else startCamera();
  };

  const handleClear = () => {
    if (!window.confirm(t.confirmClear)) return;
    if (saveMySigns(user?.id, [])) {
      setExamples([]);
      choose('A');
    }
  };

  const getMessage = () => {
    if (phase === 'countdown') return t.countdown(letter, secondsLeft);
    if (phase === 'recording') return t.recording(letter);
    if (problem) return t.problems[problem.status](letter, problem.looksLike);
    return allDone ? t.done : t.ready;
  };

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
            <div className={`aspect-[4/3] w-full rounded-xl ${phase === 'recording' ? 'ring-4 ring-[#BA1A1A]' : ''}`}>
              <CameraView camera={camera} labels={t.camera} lang={lang} />
            </div>
            <p role="status" className="bg-white rounded-xl border border-[#D1E4F8] p-md font-semibold">
              {getMessage()}
            </p>
            <div className="flex flex-wrap items-center gap-sm">
              <button
                type="button"
                onClick={phase === 'idle' ? begin : () => setPhase('idle')}
                disabled={!cameraActive || cameraLoading}
                className="px-lg py-sm rounded-lg bg-primary text-white font-label-md text-label-md font-semibold hover:bg-primary-container disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {phase === 'idle' ? t.record(letter) : t.pause}
              </button>
              <button
                type="button"
                onClick={handleCameraButton}
                className="px-lg py-sm rounded-lg border border-outline-variant bg-white font-label-md text-label-md font-semibold"
              >
                {cameraOn ? t.stopCamera : t.startCamera}
              </button>
              <Link to="/live-translation" className="px-md py-sm text-primary font-label-md text-label-md font-semibold hover:underline">
                {t.back}
              </Link>
            </div>
          </section>

          <section className="xl:col-span-2 flex flex-col gap-md">
            <div className="bg-white rounded-xl border border-[#D1E4F8] overflow-hidden">
              <div className="bg-[#0B3D62] text-white p-md">
                <h2 className="text-2xl font-bold">{t.letter(letter)}</h2>
                <p className="text-sm text-white/80">{sign.handCount === 2 ? t.twoHands : t.oneHand}</p>
              </div>
              <div className="p-md">
                <SignExample sign={sign} lang={lang} />
              </div>
            </div>

            <div className="bg-white rounded-xl border border-[#D1E4F8] p-md flex flex-col gap-md">
              <p className="text-sm text-on-surface-variant">{t.recorded(recorded.size)}</p>
              <LetterPicker selected={letter} done={recorded} onSelect={choose} label={t.letters} />
              <p className="text-sm text-on-surface-variant">{t.privacy}</p>
              {recorded.size > 0 && (
                <button type="button" onClick={handleClear} className="self-start text-sm text-red-700 font-semibold hover:underline">
                  {t.clear}
                </button>
              )}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
