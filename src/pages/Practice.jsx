import { useCallback, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import confetti from 'canvas-confetti';
import CameraView from '../components/CameraView';
import LanguageToggle from '../components/LanguageToggle';
import LetterPicker from '../components/LetterPicker';
import PortalSidebar from '../components/PortalSidebar';
import SignExample from '../components/SignExample';
import { useAuth } from '../context/AuthContext';
import useSignRecognition, { REFERENCE_SIGNS } from '../hooks/useSignRecognition';
import { getProgress, markLessonComplete } from '../utils/progress';
import { scoreAgainstLetter } from '../utils/signRecognition';

const translations = {
  en: {
    title: 'Practice',
    subtitle: 'Copy the sign and hold it still to pass',
    camera: {
      feed: 'Live camera',
      starting: 'Starting the camera…',
      off: 'The camera is off. Start it to practise.',
      loadingModel: 'Loading hand tracking…',
    },
    start: 'Start camera',
    stop: 'Stop camera',
    lesson: (n, total) => `Lesson ${n} of ${total}`,
    letter: (letter) => `Letter ${letter}`,
    twoHands: 'Use both hands. Copy the photo.',
    oneHand: 'Use one hand. Copy the photo.',
    letters: 'Letters',
    score: 'Match',
    feedback: {
      off: 'Start the camera to begin',
      no_hand: 'Show your hands to the camera',
      needs_two_hands: 'This letter needs both hands',
      needs_one_hand: 'This letter uses only one hand',
      holding: 'Correct! Hold still…',
      passed: 'Passed! Go to the next lesson.',
      adjust: 'Keep adjusting your hands to match the photo',
    },
    looksLike: (letter) => `That looks like ${letter}. Compare your hands with the photo.`,
    previous: 'Previous',
    skip: 'Skip',
    next: 'Next lesson',
    finish: 'Finish',
  },
  hi: {
    title: 'अभ्यास',
    subtitle: 'संकेत की नकल करें और पास होने के लिए स्थिर रखें',
    camera: {
      feed: 'लाइव कैमरा',
      starting: 'कैमरा शुरू हो रहा है…',
      off: 'कैमरा बंद है। अभ्यास के लिए इसे चालू करें।',
      loadingModel: 'हाथ की पहचान लोड हो रही है…',
    },
    start: 'कैमरा चालू करें',
    stop: 'कैमरा बंद करें',
    lesson: (n, total) => `पाठ ${n} / ${total}`,
    letter: (letter) => `अक्षर ${letter}`,
    twoHands: 'दोनों हाथों का उपयोग करें। फ़ोटो की नकल करें।',
    oneHand: 'एक हाथ का उपयोग करें। फ़ोटो की नकल करें।',
    letters: 'अक्षर',
    score: 'मिलान',
    feedback: {
      off: 'शुरू करने के लिए कैमरा चालू करें',
      no_hand: 'अपने हाथ कैमरे को दिखाएं',
      needs_two_hands: 'इस अक्षर में दोनों हाथ लगते हैं',
      needs_one_hand: 'इस अक्षर में केवल एक हाथ लगता है',
      holding: 'सही! स्थिर रखें…',
      passed: 'पास! अगले पाठ पर जाएं।',
      adjust: 'फ़ोटो से मिलाने के लिए हाथ ठीक करते रहें',
    },
    looksLike: (letter) => `यह ${letter} जैसा लगता है। अपने हाथों को फ़ोटो से मिलाएं।`,
    previous: 'पिछला',
    skip: 'छोड़ें',
    next: 'अगला पाठ',
    finish: 'समाप्त',
  },
};

/** One lesson per ISL letter. Lesson 1 is A and lesson 26 is Z. */
const LESSONS = REFERENCE_SIGNS.map((sign, index) => ({ id: index + 1, letter: sign.letter, sign }));

export default function Practice() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { user } = useAuth();
  const [lang, setLang] = useState('en');
  const [passedIds, setPassedIds] = useState([]); // passed in this visit
  const [completedIds, setCompletedIds] = useState(() => getProgress(user?.email).completedIds); // ever passed
  const t = translations[lang];

  const index = Math.max(0, LESSONS.findIndex((item) => item.id === Number(id)));
  const lesson = LESSONS[index];
  const isLast = index === LESSONS.length - 1;
  const passed = passedIds.includes(lesson.id);
  const completedLetters = new Set(LESSONS.filter((item) => completedIds.includes(item.id)).map((item) => item.letter));

  const handleLetter = useCallback(
    (letter, hands) => {
      if (letter !== lesson.letter || passed) return;
      if (scoreAgainstLetter(hands, lesson.sign).status !== 'scored') return;
      setPassedIds((ids) => [...ids, lesson.id]);
      markLessonComplete(lesson.id, user?.email);
      setCompletedIds(getProgress(user?.email).completedIds);
      confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 }, disableForReducedMotion: true });
    },
    [lesson, passed, user?.email]
  );

  const camera = useSignRecognition({ onLetter: handleLetter });
  const { cameraActive, cameraLoading, signs, measuredHands, detection, holdProgress, resetHold, startCamera, stopCamera } = camera;

  const result = scoreAgainstLetter(measuredHands, signs[index]);

  const getFeedback = () => {
    if (passed) return t.feedback.passed;
    if (!cameraActive) return t.feedback.off;
    if (result.status !== 'scored') return t.feedback[result.status];
    if (detection.status === 'match') {
      return detection.letter === lesson.letter ? t.feedback.holding : t.looksLike(detection.letter);
    }
    return t.feedback.adjust;
  };

  const goTo = (nextIndex) => {
    resetHold();
    if (nextIndex >= LESSONS.length) navigate('/learning-complete');
    else navigate(`/practice/${LESSONS[nextIndex].id}`);
  };

  const holdingTarget = result.status === 'scored' && detection.status === 'match' && detection.letter === lesson.letter;
  const cameraOn = cameraActive || cameraLoading;

  return (
    <div className="bg-[#EAF3FC] font-body-md text-on-surface min-h-screen">
      <PortalSidebar active="practice" lang={lang} />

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

            <div className="bg-white rounded-xl border border-[#D1E4F8] p-md flex flex-wrap sm:flex-nowrap items-center gap-md">
              <div className="w-20 shrink-0 text-center">
                <p className={`text-3xl font-bold ${passed ? 'text-custom-green' : 'text-navy'}`}>{result.score}%</p>
                <p className="text-xs text-on-surface-variant">{t.score}</p>
              </div>
              <div className="flex-1">
                <p aria-live="polite" className="font-label-md text-label-md font-semibold">{getFeedback()}</p>
                <div className="mt-sm h-2 rounded-full bg-surface-container-high overflow-hidden">
                  <div
                    className="h-full bg-custom-green"
                    style={{ width: `${passed ? 100 : holdingTarget ? holdProgress : 0}%` }}
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={cameraOn ? stopCamera : startCamera}
                className={`w-full sm:w-auto shrink-0 px-md py-sm rounded-lg text-white font-label-md text-label-md font-semibold transition-colors ${
                  cameraOn ? 'bg-[#BA1A1A] hover:bg-red-800' : 'bg-primary hover:bg-primary-container'
                }`}
              >
                {cameraOn ? t.stop : t.start}
              </button>
            </div>
          </section>

          <section className="xl:col-span-2 bg-white rounded-xl border border-[#D1E4F8] overflow-hidden">
            <div className="bg-[#0B3D62] text-white p-md">
              <p className="text-sm text-white/80">{t.lesson(index + 1, LESSONS.length)}</p>
              <h2 className="text-2xl font-bold">{t.letter(lesson.letter)}</h2>
            </div>
            <div className="p-md flex flex-col gap-md">
              <p>{lesson.sign.handCount === 2 ? t.twoHands : t.oneHand}</p>
              <SignExample sign={lesson.sign} lang={lang} />
              <LetterPicker
                selected={lesson.letter}
                done={completedLetters}
                onSelect={(letter) => goTo(LESSONS.findIndex((item) => item.letter === letter))}
                label={t.letters}
              />
            </div>
            <div className="p-md border-t border-[#D1E4F8] flex justify-between">
              <button
                type="button"
                onClick={() => goTo(index - 1)}
                disabled={index === 0}
                className="px-md py-sm rounded-lg text-on-surface-variant font-label-md text-label-md hover:bg-surface-container-low disabled:opacity-40"
              >
                {t.previous}
              </button>
              <button
                type="button"
                onClick={() => goTo(index + 1)}
                className={`px-lg py-sm rounded-lg font-label-md text-label-md font-semibold ${
                  passed ? 'bg-primary text-white hover:bg-primary-container' : 'border border-outline-variant hover:bg-surface-container-low'
                }`}
              >
                {isLast ? t.finish : passed ? t.next : t.skip}
              </button>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
