import { CAMERA_ERROR_MESSAGES } from '../utils/cameraErrors';
import HandSkeleton from './HandSkeleton';

/** Mirrored webcam picture with the detected hands drawn on top. */
export default function CameraView({ camera, labels, lang }) {
  const { cameraActive, cameraLoading, hands, error, videoSize, videoRef, canvasRef } = camera;
  const { width, height } = videoSize;

  return (
    <div className="relative w-full h-full min-h-[320px] bg-[#1A1A2E] rounded-xl overflow-hidden">
      <video
        ref={videoRef}
        muted
        playsInline
        aria-label={labels.feed}
        className={`absolute inset-0 w-full h-full object-cover -scale-x-100 ${cameraActive ? '' : 'invisible'}`}
      />
      <canvas ref={canvasRef} className="hidden" aria-hidden="true" />

      {cameraActive && hands.length > 0 && (
        // "slice" crops the drawing exactly like object-cover crops the video
        <svg
          className="absolute inset-0 w-full h-full -scale-x-100 pointer-events-none"
          viewBox={`0 0 ${width} ${height}`}
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <HandSkeleton hands={hands} width={width} height={height} />
        </svg>
      )}

      {!cameraActive && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-sm p-lg text-center text-white/80">
          <span className="material-symbols-outlined text-[56px]" aria-hidden="true">
            {cameraLoading ? 'hourglass_top' : 'videocam_off'}
          </span>
          <p role={error ? 'alert' : undefined} className="font-label-md text-label-md max-w-sm">
            {error ? CAMERA_ERROR_MESSAGES[lang][error] : cameraLoading ? labels.starting : labels.off}
          </p>
        </div>
      )}

      {cameraActive && cameraLoading && (
        <p className="absolute top-3 left-3 right-3 bg-black/70 text-white text-xs rounded-lg px-3 py-2">
          {labels.loadingModel}
        </p>
      )}
    </div>
  );
}
