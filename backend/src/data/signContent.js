/** ISL lessons and words used by the API, the seed script and the video upload. */
export const getVideoUrl = (messageId) =>
  `${process.env.SUPABASE_URL}/storage/v1/object/public/sign-videos/${messageId}.mp4`;

export const makeVocabulary = (id, serviceId, word, messageId) => ({
  id,
  service_id: serviceId,
  word,
  sign_key: messageId,
  media_type: 'video',
  media_url: getVideoUrl(messageId),
  instruction_text: 'Fingerspell the key word in ISL, one hand shape for each letter.',
});

export const VOCABULARIES = [
  makeVocabulary('vocab_1', 'serv_1', 'File a Complaint', 'complaint'),
  makeVocabulary('vocab_2', 'serv_2', 'Emergency Assistance', 'emergency'),
  makeVocabulary('vocab_3', 'serv_4', 'Licence Application', 'license'),
  makeVocabulary('vocab_4', 'serv_1', 'Thank You', 'thanks'),
];

// One lesson for each ISL letter
export const LESSONS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((letter, index) => ({
  id: index + 1,
  name: `Letter ${letter}`,
  sign: letter,
  instruction: `Copy the photo of the ISL letter ${letter} in Practice.`,
  video_url: null,
}));
