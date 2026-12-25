<div align="center">

# 👐 GodSign ISL

**Helping government counters and deaf visitors understand each other in Indian Sign Language**

[**Live website**](https://god-sign-isl-eight.vercel.app) · [Try the demo](#try-the-demo) · [How it works](#how-it-works) · [Run it yourself](#run-it-on-your-computer)

![React](https://img.shields.io/badge/React_19-0B3D62?logo=react)
![Node.js](https://img.shields.io/badge/Node.js-0B3D62?logo=nodedotjs)
![Express](https://img.shields.io/badge/Express-0B3D62?logo=express)
![Socket.IO](https://img.shields.io/badge/Socket.IO-0B3D62?logo=socketdotio)
![Supabase](https://img.shields.io/badge/Supabase-0B3D62?logo=supabase)

<img src="docs/screenshots/home.jpg" alt="GodSign home page with an Indian Sign Language video" width="800">

</div>

## The problem

A deaf person at a police station, hospital or government office often finds that nobody at the counter knows sign language. Simple requests become difficult for both sides.

GodSign gives the officer a dashboard and the visitor a tablet. The officer clicks a message, and the tablet shows it straight away as an **Indian Sign Language (ISL)** video with English and Hindi text. Staff can also learn the ISL alphabet using their webcam.

It started as a project for the **Yuva 6.0 hackathon**.

## Features

- **Live counter tablet:** one click on the dashboard shows an ISL video on that counter's tablet.
- **Visitor kiosk:** visitors choose what they need, see it in ISL and rate their visit, without a login.
- **Four departments:** Police, Health, Revenue and Transport each have their own six messages.
- **ISL practice:** the webcam checks all 26 letters. Camera video never leaves the browser.
- **Certificate:** finishing all the letters and videos unlocks a PDF certificate.
- **Reports:** messages sent, visitor ratings and staff training progress.
- **Profile:** each user sees their own details, role and learning progress.
- **English and Hindi** on the main screens.

## Screenshots

| Staff dashboard | Visitor kiosk |
| :---: | :---: |
| <img src="docs/screenshots/dashboard.jpg" alt="Staff dashboard with six police messages"> | <img src="docs/screenshots/kiosk.jpg" alt="Kiosk screen where a visitor chooses a service in Hindi"> |
| **Learning** | **Reports** |
| <img src="docs/screenshots/learning.jpg" alt="Learning page with an ISL video and lesson list"> | <img src="docs/screenshots/reports.jpg" alt="Reports page with sample data"> |

## Try the demo

Open the [live website](https://god-sign-isl-eight.vercel.app), choose **Sign In**, and use the **Demo Credentials** button. The password for every demo account is `password123`.

| Email | What you see |
| :--- | :--- |
| `police@godsign.gov.in` | Police dashboard |
| `health@godsign.gov.in` | Health dashboard |
| `revenue@godsign.gov.in` | Revenue dashboard |
| `transport@godsign.gov.in` | Transport dashboard |
| `admin@godsign.gov.in` | Dashboard, and reports for all departments |
| `citizen@godsign.gov.in` | Learning and practice |

These accounts exist only in this project and show sample data. Real accounts never see it.

**See the live tablet:** sign in as the police officer, click **Open the kiosk screen** at the bottom of the side menu, and drag that tab into its own window so you can see both. Then click a message on the dashboard.

> The backend uses free hosting that sleeps when nobody is using it. The first visit can take about a minute to connect.

## How it works

```mermaid
flowchart LR
    O[Officer dashboard] <-->|Live messages| B[Express + Socket.IO backend]
    B <-->|Live messages| T[Counter tablet]
    O -->|Login and own profile| S[(Supabase)]
    B -->|Progress, ratings, reports| S
    S -->|ISL videos| T
```

**Sending a message.** The officer's browser sends only a message id. The server checks who the officer is and decides which tablet gets it, so an officer cannot send to another department.

**Recognising a letter**

1. MediaPipe Hands finds 21 points on each hand, inside the browser.
2. The points are adjusted, so distance from the camera and position in the picture do not matter.
3. They are compared with real ISL examples, using both hands because most ISL letters need two.
4. The closest letter is accepted only if it is a good match and clearly better than the others.

This method is called *nearest neighbour*. No model was trained for this project.

## Tech stack

| Part | Used | Hosted on |
| :--- | :--- | :--- |
| Frontend | React 19, Vite, Tailwind CSS, MediaPipe Hands, jsPDF | Vercel |
| Backend | Node.js, Express, Socket.IO, Zod | Render |
| Database, login, videos | Supabase (PostgreSQL) | Supabase |

## Security

- **Roles:** everyone who signs up is a citizen. Only an administrator can make someone an officer.
- **Row Level Security:** database rules stop users from reading or changing other people's data.
- **Server checks:** the backend checks login, role and department itself and never trusts the browser.
- **Signed tablet links:** a real counter's tablet needs a signed code that only signed-in staff can get.
- **Safe input:** Zod checks input, and request size and rate are limited.
- **Browser protection:** a content security policy and other security headers are set in `vercel.json`.

## Run it on your computer

You need **Node.js 22 or newer** and a free [Supabase](https://supabase.com) project.

**1. Get the code**

```bash
git clone https://github.com/Harsh20056/GodSign_ISL.git
cd GodSign_ISL
npm install
npm install --prefix backend
```

**2. Add your keys**

Copy `.env.example` to `.env`, and `backend/.env.example` to `backend/.env`. Fill in the values from your Supabase project settings.

> The Supabase **secret key** belongs only in `backend/.env`. Never put it in the frontend or on GitHub.

**3. Create the database**

Run all of [`supabase/setup.sql`](supabase/setup.sql) in the Supabase SQL editor.

**4. Add the demo accounts and videos**

```bash
npm run seed --prefix backend
```

This deletes and recreates the six demo accounts and their sample data. For the videos, follow [tools/sign-videos](tools/sign-videos/README.md).

**5. Start it**

Run each command in its own terminal:

```bash
npm run dev --prefix backend
```

```bash
npm run dev
```

Then open http://localhost:5173.

**Adding an officer:** after they sign up, open the `profiles` table in Supabase. Set their `role` to `operator` and their `department` to `police`, `health`, `revenue` or `transport`.

## Tests

```bash
npm test
```

```bash
npm run test:security --prefix backend
```

The first tests letter recognition, progress and the tablet rules. The second tests access control and needs `backend/.env`.

## Project structure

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

<details>
<summary><b>API reference</b></summary>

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
| `staff_join` | Dashboard | Proves who the officer is |
| `send_to_tablet` | Dashboard | Sends a message by its id |
| `receive_phrase` | Server | Shows the message on the tablet |
| `tablet_status` | Server | Says whether a tablet is connected |

</details>

## Known limits

- The videos **fingerspell one key word** per message. They are not full ISL sentences and have not been checked by an ISL interpreter.
- Only still hand shapes are recognised. Similar letters can be confused, especially in poor light.
- The certificate shows that the course was completed. It is not an official qualification.

## What could come next

- Full ISL sentences, recorded and checked by an ISL interpreter
- An admin page to approve officers
- More departments and Indian languages

## Credits

The hand examples and the 26 letter photos in `public/signs` (cropped and resized) come from *A Multimodal Indian Sign Language Dataset for English and Marathi Alphabet Signs and Numerical Digits with Pose and Skin Segmentation Representations* by Hambir et al., Mendeley Data, V3, [doi:10.17632/2tj6c7pzfk.3](https://data.mendeley.com/datasets/2tj6c7pzfk/3), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See [how they were made](tools/isl-references/README.md).

## License

MIT
