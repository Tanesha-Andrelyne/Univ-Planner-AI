# AI Uni Planner

Welcome to AI Uni Planner. If you are here expecting a fully production-ready university management platform backed by a real-time scraping cluster updating thousands of academic seminars per second, we have some news for you.

---

## Important Exhibition Disclaimer

Before you try to register for a seminar listed here or rely on this system to calculate your actual degree requirements:

1. **This is an exhibition mockup.** It was built specifically for demonstration purposes to showcase how AI can assist with academic planning, GPA visualization, and skill roadmap generation.
2. **The database is static.** The database of seminars, electives, certificates, and competitions is not actively renewed, live-synced, or connected to any real university registrar. If a seminar listed in the app happened three months ago or exists only in our imagination, now you know why.
3. **No real degrees were harmed.** Please do not attempt to turn in an AI-generated roadmap to your faculty dean expecting course exemptions.

---

## What Is This Project?

AI Uni Planner is a student dashboard mock-up that combines basic academic tracking with AI-driven counseling. It gives students a visual overview of their academic standing while letting an AI model offer guidance on skill mastery and elective choices.

### Key Features (Exhibition Edition)
- **Student Authentication & Profile:** Simulated sign-in and registration capturing major, concentration, semester, and GPA history.
- **Analytics & GPA Tracking:** Interactive charts powered by Chart.js to visualize academic progress over time.
- **Dynamic Skill Roadmap:** Skill checklists tailored to your major and concentration.
- **AI Counselor:** An AI interface designed to converse with students, suggest next steps, and update skill checklists dynamically.
- **Curated (Mock) Recommendations:** Suggested electives, certifications, and academic seminars designed to demonstrate the user interface layout during the exhibition.

---

## Tech Stack

- **Backend:** Node.js, Express
- **AI Engine:** GPT4All Local AI Server (`Reasoner v1`)
- **Database & Auth:** Firebase Admin SDK
- **Frontend:** Vanilla HTML, CSS, JavaScript, and Chart.js

---

## Setup & Running Locally

If you wish to run this exhibition mockup on your local machine:

### 1. Prerequisites
- **Node.js (v18 or higher recommended):** Because JavaScript runs everywhere now.
- **Firebase Project Credentials:** Placed as `serviceAccountKey.json` in the root directory.
- **GPT4All Application:** Needed for running the AI counselor locally on your machine without consuming cloud API budget.

### 2. Install Dependencies
```bash
npm install
```

### 3. Place Firebase Credentials
Download your Firebase Admin SDK service account key JSON file, rename it to `serviceAccountKey.json`, and place it directly in the project root directory.

### 4. Setting Up Local AI (GPT4All)
Because cloud tokens are expensive and local privacy is nice, this app uses GPT4All in local API mode:

1. Download and install **GPT4All** from [gpt4all.io](https://gpt4all.io).
2. Open GPT4All, open the model library, and select the model `Reasoner v1` (matching the `MODEL_NAME` specified in `server.js`).
3. Open GPT4All **Settings** -> **Application** section.
4. Toggle **Enable Local API Server** to **ON**. This enables the local REST API server at `http://localhost:4891`.
5. Keep GPT4All open and running in local server mode while using the app.

### 5. Populate Mock Database (Optional)
To load the initial exhibition dataset (mock seminars, skills, electives):
```bash
node populate_db.js
```

### 6. Launch Server
```bash
node server.js
```

Navigate to `http://localhost:3000` in your web browser.

---

## Troubleshooting

- **Server fails on start:** You likely forgot `serviceAccountKey.json` or placed it in the wrong folder.
- **AI responses say "Yikes, something broke":** Ensure GPT4All is running with the Local API Server enabled on port 4891 and the correct model (`Reasoner v1`) is loaded.
- **Empty recommendation lists:** Run `node populate_db.js` to re-seed the local mock dataset.

---

## Final Note

Enjoy the exhibition demo! Remember: AI can help plan your study roadmaps, but it still cannot take your midterms for you.
