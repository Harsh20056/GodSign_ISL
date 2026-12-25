import { useCallback, useEffect, useRef, useState } from 'react';
import { cameraError, toCameraErrorCode } from '../utils/cameraErrors';

/**
 * Runs the webcam through MediaPipe Hands, entirely in the browser.
 * Video frames are never uploaded.
 *
 * Give the returned videoRef to a visible <video> and canvasRef to a hidden <canvas>.
 * error is a key of CAMERA_ERROR_MESSAGES, so pages can show it in any language.
 * onHands (optional) is called after every frame with the detected hands and the
 * picture's width / height.
 */

const MEDIAPIPE_URL = 'https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1675469240';
// The browser refuses the script if the file ever differs from the one we tested
const MEDIAPIPE_HASH = 'sha384-oHwoZ9HyKv5ark5VOH+XWdbNfmhYtptAOBuV8plz6mAfXvTA6d8fULuYllWouEK2';

let scriptPromise = null;

const loadMediaPipe = () => {
  if (window.Hands) return Promise.resolve();
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = `${MEDIAPIPE_URL}/hands.js`;
      script.integrity = MEDIAPIPE_HASH;
      script.crossOrigin = 'anonymous';
      script.onload = resolve;
      script.onerror = () => {
        scriptPromise = null; // allow another attempt
        script.remove();
        reject(cameraError('modelFailed'));
      };
      document.head.appendChild(script);
    });
  }
  return scriptPromise;
};

const createHandModel = async (onResults) => {
  await loadMediaPipe();
  const model = new window.Hands({ locateFile: (file) => `${MEDIAPIPE_URL}/${file}` });
  model.setOptions({
    maxNumHands: 2,
    modelComplexity: 1,
    minDetectionConfidence: 0.3, // below the usual 0.5, to find the second hand more often
    minTrackingConfidence: 0.5,
  });
  model.onResults(onResults);
  await model.initialize();
  return model;
};

export default function useHandTracking({ onHands } = {}) {
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraLoading, setCameraLoading] = useState(false);
  const [hands, setHands] = useState([]);
  const [error, setError] = useState(null);
  const [videoSize, setVideoSize] = useState({ width: 640, height: 480 });

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const modelRef = useRef(null);
  const onHandsRef = useRef(onHands);

  // Every start or stop gets a new number. Slow steps compare it to know
  // whether the camera was stopped while they were still waiting.
  const sessionRef = useRef(0);

  useEffect(() => {
    onHandsRef.current = onHands;
  }, [onHands]);

  const stopCamera = useCallback(() => {
    sessionRef.current += 1;
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) videoRef.current.srcObject = null;
    modelRef.current?.close();
    modelRef.current = null;
    setCameraActive(false);
    setCameraLoading(false);
    setHands([]);
    onHandsRef.current?.([], 1);
  }, []);

  const startCamera = useCallback(async () => {
    stopCamera();
    const session = sessionRef.current;
    const isCurrent = () => sessionRef.current === session;

    setError(null);
    setCameraLoading(true);

    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw cameraError('unsupported');
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 } },
      });
      if (!isCurrent()) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }

      streamRef.current = stream;
      stream.getVideoTracks()[0].addEventListener('ended', () => {
        if (!isCurrent()) return;
        stopCamera();
        setError('disconnected');
      });

      const video = videoRef.current;
      video.srcObject = stream;
      await video.play();
      if (!isCurrent()) return;
      setVideoSize({ width: video.videoWidth || 640, height: video.videoHeight || 480 });
      setCameraActive(true);

      const model = await createHandModel((results) => {
        if (!isCurrent()) return;
        const detected = results.multiHandLandmarks ?? [];
        setHands(detected);
        onHandsRef.current?.(detected, video.videoWidth / video.videoHeight);
      });
      if (!isCurrent()) {
        model.close();
        return;
      }
      modelRef.current = model;
      setCameraLoading(false);

      const processFrame = async () => {
        if (!isCurrent()) return;
        const canvas = canvasRef.current;
        if (canvas && video.readyState >= 2 && video.videoWidth > 0) {
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          canvas.getContext('2d').drawImage(video, 0, 0);
          try {
            await model.send({ image: canvas });
          } catch (inferenceError) {
            if (!isCurrent()) return;
            console.error('Hand tracking failed:', inferenceError);
            stopCamera();
            setError('trackingFailed');
            return;
          }
        }
        if (isCurrent()) requestAnimationFrame(processFrame);
      };
      processFrame();
    } catch (startError) {
      if (!isCurrent()) return;
      console.error('Could not start the camera:', startError);
      stopCamera();
      setError(toCameraErrorCode(startError));
    }
  }, [stopCamera]);

  useEffect(() => stopCamera, [stopCamera]);

  return {
    cameraActive,
    cameraLoading,
    hands,
    error,
    videoSize,
    videoRef,
    canvasRef,
    startCamera,
    stopCamera,
  };
}
