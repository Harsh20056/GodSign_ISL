# 👐 GodSign ISL

GodSign helps government counters and deaf visitors understand each other in **Indian Sign Language (ISL)**. An officer picks a message on a dashboard and a tablet at the counter shows it as an ISL video. Staff can also learn the ISL alphabet with their webcam.

Made for the Yuva 6.0 hackathon.

## What it does

- **Counter tablet (kiosk):** a visitor chooses a request, sees it fingerspelled in ISL with English or Hindi captions, and rates the visit. No login needed.
- **Staff dashboard:** each department has six ready messages. One click sends a message to that department's tablet.
- **Learning:** practise all 26 ISL letters. MediaPipe finds the hand points in the browser and they are compared with real ISL examples. Camera video is never uploaded.
- **Certificate:** passing all 26 letters and watching six message videos unlocks a PDF certificate of completion.
- **Reports:** messages sent, visitor ratings and staff progress, from the database. Officers see their own department and admins see all.
- **Demo and real data are separate:** demo logins see only sample data, and real accounts see only real data.

### Limits

- The ISL videos fingerspell one key word per message. They are not full ISL sentences and have not been checked by an ISL interpreter.
- Letter recognition compares still hand shapes. Some similar letters are confused, and it is less accurate in poor light.
- Progress is reported by the learner's browser, so the certificate shows completion of the course. It is not an official qualification.

## Tech stack

| Part | Used |
| :--- | :--- |
| Frontend | React 19, Vite, Tailwind CSS, MediaPipe Hands, jsPDF |
| Backend | Node.js, Express, Socket.IO, Zod |
| Database, login, video storage | Supabase (PostgreSQL) |

## Run it on your computer

You need Node.js 22 or newer and a free [Supabase](https://supabase.com) project.

**1. Get the code**

```bash
git clone https://github.com/Harsh20056/GodSign_ISL.git
cd GodSign_ISL
npm install
cd backend
npm install
```

**2. Add your keys.** Copy `.env.example` to `.env`, and `backend/.env.example` to `backend/.env`. Fill in the values from your Supabase project settings. The secret key belongs only in `backend/.env`.

**3. Create the database.** Run all of `supabase/setup.sql` in the Supabase SQL editor. If you set it up earlier, run only the newer files in `supabase/migrations`.

**4. Add the demo accounts and videos**

- Demo accounts: `npm run seed` in `backend`. This deletes and recreates the six demo accounts and their data.
- Videos: follow [tools/sign-videos](tools/sign-videos/README.md).

**5. Start it.** Run `npm run dev` in `backend`, and again in the main folder in a second terminal. Open http://localhost:5173.

## Demo accounts

The password for all of them is `password123`. The **Demo Credentials** button on the login page fills it in.

| Email | Opens |
| :--- | :--- |
| `police@godsign.gov.in` | Police dashboard |
| `health@godsign.gov.in` | Health dashboard |
| `revenue@godsign.gov.in` | Revenue dashboard |
| `transport@godsign.gov.in` | Transport dashboard |
| `admin@godsign.gov.in` | Reports for all departments |
| `citizen@godsign.gov.in` | Learning |

These addresses exist only inside this project.

**Adding real staff:** everyone who signs up is a citizen. To make someone an officer, set their `role` to `operator` and their `department` in the `profiles` table in Supabase.

## How the code is organised

```text
src/                  Frontend
  pages/              One file per screen
  components/         Shared parts of screens
  context/            Who is signed in, and their progress
  hooks/              Camera, letter recognition, live tablet link
  utils/              Plain functions, with their tests
  data/               Letters, messages, departments, ISL examples
backend/src/          Backend
  app.js              Express app and security settings
  liveConnections.js  Live link between dashboards and tablets
  tablets.js          Which tablet belongs to whom
  routes/             Progress, ratings and reports
  middleware/         Login check, rate limit, input check, errors
  scripts/            Demo data, video upload, security tests
supabase/             Database tables, rules and report functions
tools/                Scripts that made the ISL examples and videos
```

## API

| Request | Who may use it | Purpose |
| :--- | :--- | :--- |
| `GET /api/progress` | Signed in | Own letters and videos |
| `POST /api/progress` | Signed in | Save own progress |
| `DELETE /api/progress` | Demo accounts | Put the sample data back |
| `GET /api/reports/summary` | Officers, admins | Reports |
| `POST /api/feedback` | A tablet with its setup link, or a demo tablet | Save a rating |
| `GET /api/auth/me` | Signed in | Own account |
| `GET /api/services`, `GET /api/lessons` | Everyone | Public content |

| Live message | From | Purpose |
| :--- | :--- | :--- |
| `kiosk_join` | Tablet | Connects a tablet to its counter |
| `staff_join` | Dashboard | Proves who the officer is; the server decides their tablet |
| `send_to_tablet` | Dashboard | Sends a message by its id |
| `receive_phrase` | Server | Shows the message on the tablet |
| `tablet_status` | Server | Tells the dashboard whether a tablet is connected |

## Security

- The backend checks the login, role and department on every request. The browser cannot choose whose data it gets.
- Database row level security stops the browser's key from reading or changing other people's data.
- A real counter's tablet needs a signed code, which only signed-in staff get in their tablet link.
- Input is checked with Zod, request size and rate are limited, and error details are hidden outside development.
- The website sends a content security policy and other security headers (`vercel.json`).

## Tests

```bash
npm test
```

The security tests need `backend/.env`. Run them in `backend`:

```bash
npm run test:security
```

## Credit

The ISL letter examples are hand points extracted from, and the 26 letter photos in `public/signs` are cropped and resized from, *A Multimodal Indian Sign Language Dataset for English and Marathi Alphabet Signs and Numerical Digits with Pose and Skin Segmentation Representations* by Hambir et al., Mendeley Data, V3, [doi:10.17632/2tj6c7pzfk.3](https://data.mendeley.com/datasets/2tj6c7pzfk/3), licensed under CC BY 4.0. See [tools/isl-references](tools/isl-references/README.md) for how they were made.

## License

MIT
