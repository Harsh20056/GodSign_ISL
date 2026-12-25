/** Messages for each camera problem useHandTracking can report. */
export const CAMERA_ERROR_MESSAGES = {
  en: {
    blocked: 'Camera permission is blocked. Allow the camera in your browser, then start it again.',
    notFound: 'No camera found. Connect a webcam, then start it again.',
    inUse: 'Another app is using the camera. Close it, then start the camera again.',
    unsupported: 'This browser cannot use the camera. Open the site on localhost or HTTPS.',
    modelFailed: 'Hand tracking could not be loaded. Check your internet connection.',
    disconnected: 'The camera was disconnected. Reconnect it, then start it again.',
    trackingFailed: 'Hand tracking stopped working. Start the camera again.',
    unknown: 'The camera could not start. Try again.',
  },
  hi: {
    blocked: 'कैमरे की अनुमति बंद है। ब्राउज़र में कैमरे की अनुमति दें, फिर दोबारा चालू करें।',
    notFound: 'कोई कैमरा नहीं मिला। वेबकैम जोड़ें, फिर दोबारा चालू करें।',
    inUse: 'कोई दूसरा ऐप कैमरे का उपयोग कर रहा है। उसे बंद करें, फिर कैमरा दोबारा चालू करें।',
    unsupported: 'यह ब्राउज़र कैमरे का उपयोग नहीं कर सकता। साइट को localhost या HTTPS पर खोलें।',
    modelFailed: 'हाथ की पहचान लोड नहीं हो सकी। अपना इंटरनेट कनेक्शन जांचें।',
    disconnected: 'कैमरा हट गया। उसे फिर से जोड़ें, फिर दोबारा चालू करें।',
    trackingFailed: 'हाथ की पहचान रुक गई। कैमरा दोबारा चालू करें।',
    unknown: 'कैमरा चालू नहीं हो सका। फिर कोशिश करें।',
  },
};

const CODE_BY_ERROR_NAME = {
  NotAllowedError: 'blocked',
  NotFoundError: 'notFound',
  NotReadableError: 'inUse',
};

/** Turn a browser error, or one of our own { code } errors, into a message key. */
export const toCameraErrorCode = (error) =>
  error.code in CAMERA_ERROR_MESSAGES.en ? error.code : CODE_BY_ERROR_NAME[error.name] || 'unknown';

export const cameraError = (code) => Object.assign(new Error(code), { code });
