# Sign videos

Makes one short video for each message in `src/data/messages.js`. The key word of the
message is fingerspelled in Indian Sign Language with the real hand photos in `public/signs`,
one second per letter, next to the message in English and Hindi.

1. `node tools/sign-videos/server.mjs`, then open http://localhost:5181/ and wait for "Done".
   The videos are saved in `tools/sign-videos/output` (not in git).
2. `npm --prefix backend run upload-videos` puts them in the public `sign-videos` bucket on Supabase
   and lists them in the `vocabularies` table.

To use a recording of a signer instead, save it in `output` with the message's id as its name,
for example `help.mp4` (at most 2 MB), and run step 2 again. No code changes are needed.
Running step 1 again replaces it.

Hand photos: Hambir et al., https://data.mendeley.com/datasets/2tj6c7pzfk/3, CC BY 4.0, cropped.
Fingerspelling gives the key word, not a full signed sentence. An ISL teacher should review the videos.
