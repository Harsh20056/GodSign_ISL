import { useCallback, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import CameraView from '../components/CameraView';
import LanguageToggle from '../components/LanguageToggle';
import PortalSidebar from '../components/PortalSidebar';
import { getMessageGroup, getMessagesFor } from '../data/messages';
import useSignRecognition from '../hooks/useSignRecognition';
import { getProgress, markMessageWatched } from '../utils/progress';
import { getVideoUrl } from '../utils/signVideos';

const translations = {
  en: {
    title: 'Learning',
    subtitle: 'The six messages your department uses most, in Indian Sign Language',
    vocabulary: {
      police: 'Police vocabulary',
      health: 'Health vocabulary',
      revenue: 'Revenue vocabulary',
      transport: 'Transport vocabulary',
      admin: 'Administration vocabulary',
      citizen: 'General vocabulary',
    },
    lesson: (number, total) => `Lesson ${number} / ${total}`,
    progress: (done, total) => `${done} of ${total} videos watched`,
    lessons: 'Lessons',
    howTo: (word) => `The video fingerspells the key word ${word}: one ISL hand shape for each letter.`,
    videoError: 'This video could not be loaded. Check your internet connection.',
    retry: 'Try again',
    previous: 'Previous',
    next: 'Next',
    finish: 'See certificate',
    tryTitle: 'Now you spell it',
    tryHint: (letter) => `Sign ${letter} and hold it still`,
    tryDone: 'Well done! You reached the end of the word.',
    tryOff: 'Start the camera to spell the word yourself. This part is optional.',
    seeLetter: (letter) => `How to sign ${letter}`,
    skip: 'Skip this letter',
    start: 'Start camera',
    stop: 'Stop camera',
    again: 'Start again',
    camera: {
      feed: 'Your webcam, mirrored',
      off: 'The camera is off.',
      starting: 'Starting the camera…',
      loadingModel: 'Loading hand tracking…',
    },
  },
  hi: {
    title: 'शिक्षण',
    subtitle: 'आपके विभाग के छह सबसे ज़रूरी संदेश, भारतीय सांकेतिक भाषा में',
    vocabulary: {
      police: 'पुलिस शब्दावली',
      health: 'स्वास्थ्य शब्दावली',
      revenue: 'राजस्व शब्दावली',
      transport: 'परिवहन शब्दावली',
      admin: 'प्रशासन शब्दावली',
      citizen: 'सामान्य शब्दावली',
    },
    lesson: (number, total) => `पाठ ${number} / ${total}`,
    progress: (done, total) => `${total} में से ${done} वीडियो देखे`,
    lessons: 'पाठ',
    howTo: (word) => `वीडियो मुख्य शब्द ${word} को अक्षर-अक्षर करके दिखाता है: हर अक्षर के लिए एक ISL संकेत।`,
    videoError: 'यह वीडियो लोड नहीं हो सका। अपना इंटरनेट कनेक्शन जांचें।',
    retry: 'फिर कोशिश करें',
    previous: 'पिछला',
    next: 'अगला',
    finish: 'प्रमाणपत्र देखें',
    tryTitle: 'अब आप संकेत करें',
    tryHint: (letter) => `${letter} का संकेत करें और स्थिर रखें`,
    tryDone: 'बहुत बढ़िया! आप शब्द के अंत तक पहुंच गए।',
    tryOff: 'शब्द का संकेत खुद करने के लिए कैमरा चालू करें। यह भाग वैकल्पिक है।',
    seeLetter: (letter) => `${letter} का संकेत देखें`,
    skip: 'यह अक्षर छोड़ें',
    start: 'कैमरा चालू करें',
    stop: 'कैमरा बंद करें',
    again: 'फिर से शुरू करें',
    camera: {
      feed: 'आपका वेबकैम, दर्पण की तरह',
      off: 'कैमरा बंद है।',
      starting: 'कैमरा शुरू हो रहा है…',
      loadingModel: 'हाथ की पहचान लोड हो रही है…',
    },
  },
};

export default function LearningPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [lang, setLang] = useState('en');
  const [index, setIndex] = useState(0);
  const [spelled, setSpelled] = useState(0); // how many letters of the word are done
  const [videoFailed, setVideoFailed] = useState(false);
  const messages = getMessagesFor(user);
  const readWatched = () => getProgress(user?.email, messages.map((item) => item.id)).watchedIds;
  const [watchedIds, setWatchedIds] = useState(readWatched);
  const t = translations[lang];

  const message = messages[index];
  const nextLetter = message.word[spelled]; // undefined once the word is finished
  const isLast = index === messages.length - 1;

  const handleLetter = useCallback(
    (letter) => {
      if (letter === nextLetter) setSpelled((count) => count + 1);
    },
    [nextLetter]
  );
  const camera = useSignRecognition({ onLetter: handleLetter });
  const { cameraActive, cameraLoading, detection, holdProgress, resetHold, startCamera, stopCamera } = camera;
  const cameraOn = cameraActive || cameraLoading;

  const goTo = (nextIndex) => {
    resetHold();
    setSpelled(0);
    setVideoFailed(false);
    setIndex(nextIndex);
  };

  const handleWatched = () => {
    markMessageWatched(message.id, user?.email);
    setWatchedIds(readWatched());
  };

  return (
    <div className="bg-[#EAF3FC] font-body-md text-on-surface min-h-screen">
      <PortalSidebar active="learning" lang={lang} />

      <div className="ml-16 lg:ml-64">
        <header className="bg-surface border-b border-outline-variant flex justify-between items-center gap-md px-lg py-sm min-h-16">
          <div>
            <h1 className="font-headline-md text-headline-md font-bold text-navy">{t.title}</h1>
            <p className="font-label-sm text-label-sm text-on-surface-variant">{t.subtitle}</p>
          </div>
          <LanguageToggle lang={lang} onChange={setLang} />
        </header>

        <main className="max-w-[1200px] mx-auto p-lg grid grid-cols-1 xl:grid-cols-5 gap-lg items-start">
          <section className="xl:col-span-3 bg-white rounded-xl border border-[#D1E4F8] overflow-hidden">
            <div className="bg-[#0B3D62] text-white p-md">
              <p className="text-sm text-white/80">
                {t.lesson(index + 1, messages.length)} · {t.vocabulary[getMessageGroup(user)]}
              </p>
              <h2 className="text-2xl font-bold">{message[lang]}</h2>
            </div>

            <div className="aspect-video bg-[#EAF3FC]">
              {videoFailed ? (
                <div role="alert" className="h-full flex flex-col items-center justify-center gap-md p-lg text-center">
                  <p>{t.videoError}</p>
                  <button type="button" onClick={() => setVideoFailed(false)} className="px-md py-sm rounded-lg border border-outline font-semibold">
                    {t.retry}
                  </button>
                </div>
              ) : (
                <video
                  key={message.id}
                  src={getVideoUrl(message.id)}
                  aria-label={message[lang]}
                  className="w-full h-full"
                  controls
                  muted
                  playsInline
                  preload="auto"
                  onEnded={handleWatched}
                  onError={() => setVideoFailed(true)}
                />
              )}
            </div>

            <p className="p-md">{t.howTo(message.word)}</p>

            <div className="p-md border-t border-[#D1E4F8] flex justify-between">
              <button
                type="button"
                onClick={() => goTo(index - 1)}
                disabled={index === 0}
                className="px-md py-sm rounded-lg font-semibold disabled:opacity-40"
              >
                {t.previous}
              </button>
              <button
                type="button"
                onClick={() => (isLast ? navigate('/learning-complete') : goTo(index + 1))}
                className="px-lg py-sm rounded-lg bg-primary text-white font-semibold"
              >
                {isLast ? t.finish : t.next}
              </button>
            </div>
          </section>

          <div className="xl:col-span-2 flex flex-col gap-lg">
            <section className="bg-white rounded-xl border border-[#D1E4F8] p-md">
              <h2 className="font-bold text-navy">{t.lessons}</h2>
              <p className="text-sm text-on-surface-variant mb-sm">{t.progress(watchedIds.length, messages.length)}</p>
              <ol className="flex flex-col gap-xs">
                {messages.map((item, itemIndex) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => goTo(itemIndex)}
                      aria-current={itemIndex === index ? 'true' : undefined}
                      className={`w-full flex items-center gap-sm px-sm py-sm rounded-lg border text-left ${
                        itemIndex === index ? 'border-primary bg-[#EAF3FC] font-semibold' : 'border-outline-variant'
                      }`}
                    >
                      <span aria-hidden="true" className="material-symbols-outlined text-navy">{item.icon}</span>
                      <span className="flex-1">{item[lang]}</span>
                      {watchedIds.includes(item.id) && <span className="text-green-800 font-bold">✓</span>}
                    </button>
                  </li>
                ))}
              </ol>
            </section>

            <section className="bg-white rounded-xl border border-[#D1E4F8] p-md flex flex-col gap-md">
              <h2 className="font-bold text-navy">{t.tryTitle}</h2>
              <div className="flex flex-wrap gap-xs">
                {[...message.word].map((letter, letterIndex) => (
                  <span
                    key={letterIndex}
                    className={`w-8 py-xs rounded text-center font-bold ${
                      letterIndex < spelled
                        ? 'bg-green-100 text-green-900'
                        : letterIndex === spelled
                          ? 'bg-[#0B3D62] text-white'
                          : 'bg-surface-container-high'
                    }`}
                  >
                    {letter}
                  </span>
                ))}
              </div>
              <div className="aspect-[4/3]">
                <CameraView camera={camera} labels={t.camera} lang={lang} />
              </div>
              <div>
                <p aria-live="polite" className="font-semibold">
                  {!nextLetter ? t.tryDone : cameraOn ? t.tryHint(nextLetter) : t.tryOff}
                </p>
                <div className="mt-sm h-2 rounded-full bg-surface-container-high overflow-hidden">
                  <div
                    className="h-full bg-custom-green"
                    style={{ width: `${detection.letter === nextLetter ? holdProgress : 0}%` }}
                  />
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-md">
                <button
                  type="button"
                  onClick={cameraOn ? stopCamera : startCamera}
                  className={`px-md py-sm rounded-lg text-white font-semibold ${cameraOn ? 'bg-[#BA1A1A]' : 'bg-primary'}`}
                >
                  {cameraOn ? t.stop : t.start}
                </button>
                {nextLetter ? (
                  <>
                    <Link to={`/practice/${nextLetter.charCodeAt(0) - 64}`} className="underline text-primary font-semibold">
                      {t.seeLetter(nextLetter)}
                    </Link>
                    {cameraOn && (
                      <button type="button" onClick={() => setSpelled((count) => count + 1)} className="underline text-primary font-semibold">
                        {t.skip}
                      </button>
                    )}
                  </>
                ) : (
                  <button type="button" onClick={() => setSpelled(0)} className="underline text-primary font-semibold">
                    {t.again}
                  </button>
                )}
              </div>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}
