import { getSignCrop } from '../utils/signCrop';
import HandSkeleton from './HandSkeleton';

const translations = {
  en: {
    photo: (letter) => `Photo of hands signing the ISL letter ${letter}`,
    skeleton: (letter) => `Hand points for the ISL letter ${letter}`,
    realHands: 'Real hands',
    whatAppSees: 'What the app sees',
    note: 'Shown as in a mirror, the way you see yourself on camera.',
    credit: 'Photo: Hambir et al.',
  },
  hi: {
    photo: (letter) => `ISL अक्षर ${letter} का संकेत करते हाथों की फ़ोटो`,
    skeleton: (letter) => `ISL अक्षर ${letter} के लिए हाथ के बिंदु`,
    realHands: 'असली हाथ',
    whatAppSees: 'ऐप क्या देखता है',
    note: 'दर्पण की तरह दिखाया गया है, जैसे आप खुद को कैमरे में देखते हैं।',
    credit: 'फ़ोटो: Hambir et al.',
  },
};

/**
 * A real photo of a letter next to its hand points. The points were read from
 * this same photo, so learners can match each line to a real finger.
 */
export default function SignExample({ sign, lang }) {
  const t = translations[lang];
  const { letter, hands } = sign;
  const { x, y, size } = getSignCrop(hands);

  return (
    <div>
      <div className="grid grid-cols-2 gap-sm">
        <figure>
          <img
            src={`/signs/${letter}.webp`}
            alt={t.photo(letter)}
            width="480"
            height="480"
            className="w-full aspect-square rounded-lg -scale-x-100 bg-[#EAF3FC]"
          />
          <figcaption className="mt-xs text-sm text-center font-semibold">{t.realHands}</figcaption>
        </figure>
        <figure>
          <svg
            role="img"
            aria-label={t.skeleton(letter)}
            viewBox={`${x * 400} ${y * 400} ${size * 400} ${size * 400}`}
            className="w-full aspect-square rounded-lg -scale-x-100 bg-[#EAF3FC]"
          >
            <HandSkeleton hands={hands} width={400} height={400} color="#2C7BE5" outline="#0B3D62" />
          </svg>
          <figcaption className="mt-xs text-sm text-center font-semibold">{t.whatAppSees}</figcaption>
        </figure>
      </div>
      <p className="mt-sm text-sm text-on-surface-variant">
        {t.note}{' '}
        <a
          href="https://data.mendeley.com/datasets/2tj6c7pzfk/3"
          target="_blank"
          rel="noreferrer"
          className="underline"
        >
          {t.credit}
        </a>{' '}
        (
        <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer" className="underline">
          CC BY 4.0
        </a>
        )
      </p>
    </div>
  );
}
