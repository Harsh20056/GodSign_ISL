/** Public address of a message's sign video in Supabase Storage. */
export const getVideoUrl = (messageId) =>
  `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/public/sign-videos/${messageId}.mp4`;
