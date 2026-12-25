import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import islExamples from '../data/islExamples.json';
import { loadMySigns } from '../utils/mySigns';
import { readExamples } from '../utils/referenceExamples';
import { addExamples, buildReferenceSigns, correctAspect, recognizeSign } from '../utils/signRecognition';
import { initialHold, updateHold } from '../utils/letterHold';
import useHandTracking from './useHandTracking';

// Built only from the ISL photos. Use these for anything that shows or checks a sign.
export const REFERENCE_SIGNS = buildReferenceSigns(readExamples(islExamples.examples));

const NOTHING_SEEN = recognizeSign([], REFERENCE_SIGNS);

/**
 * Webcam + ISL recognition + hold-to-accept, shared by every camera page.
 * onLetter(letter, hands) is called once each time a letter has been held long enough.
 * onFrame(hands) is called after every camera frame.
 * signs are the ISL references plus the signed-in person's own recordings.
 * measuredHands are the hands corrected for the camera's shape, ready for scoring.
 */
export default function useSignRecognition({ onLetter, onFrame } = {}) {
  const { user } = useAuth();
  const signs = useMemo(() => addExamples(REFERENCE_SIGNS, loadMySigns(user?.id)), [user?.id]);
  const [detection, setDetection] = useState(NOTHING_SEEN);
  const [measuredHands, setMeasuredHands] = useState([]);
  const [holdProgress, setHoldProgress] = useState(0);
  const holdRef = useRef(initialHold);
  const onLetterRef = useRef(onLetter);
  const onFrameRef = useRef(onFrame);

  useEffect(() => {
    onLetterRef.current = onLetter;
    onFrameRef.current = onFrame;
  }, [onLetter, onFrame]);

  const handleHands = useCallback((rawHands, aspect) => {
    const hands = correctAspect(rawHands, aspect);
    const result = recognizeSign(hands, signs);
    const letter = result.status === 'match' ? result.letter : null;
    const { hold, progress, acceptedLetter } = updateHold(holdRef.current, letter, performance.now());

    holdRef.current = hold;
    setMeasuredHands(hands);
    setDetection(result);
    setHoldProgress(progress);
    onFrameRef.current?.(hands);
    if (acceptedLetter) onLetterRef.current?.(acceptedLetter, hands);
  }, [signs]);

  const resetHold = useCallback(() => {
    holdRef.current = initialHold;
    setHoldProgress(0);
  }, []);

  const camera = useHandTracking({ onHands: handleHands });

  return { ...camera, signs, measuredHands, detection, holdProgress, resetHold };
}
