const express = require('express');
const cors = require('cors');
const fs = require('fs');
const crypto = require('crypto');
const { initializeApp, cert } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');

const app = express();
app.use(cors());
app.use(express.json());

let db = null;

const serviceAccountPath = './serviceAccountKey.json';
if (fs.existsSync(serviceAccountPath)) {
    const serviceAccount = require(serviceAccountPath);
    initializeApp({
        credential: cert(serviceAccount)
    });
    db = getFirestore();
    console.log("🔥 Connected to Firebase Firestore using serviceAccountKey!");
    autoSeedDatabase();
} else {
    console.warn("⚠️ serviceAccountKey.json not found! Firebase is disabled.");
}

const MOCK_DATA = {
    electives: [
        { id: "e1", title: "Machine Learning 101", minGpa: 3.0, tags: ["AI", "Tech"], url: "https://example.com/ml101" },
        { id: "e2", title: "Advanced Web Development", minGpa: 2.5, tags: ["Web Dev", "Tech"], url: "https://example.com/webdev" },
        { id: "e3", title: "Data Structures", minGpa: 2.8, tags: ["Software Engineer", "Tech"], url: "https://example.com/ds" }
    ],
    certifications: [
        { id: "c1", title: "Google Cloud Certified Professional", minGpa: 0, tags: ["Cloud", "Tech"], url: "https://cloud.google.com/certification" },
        { id: "c2", title: "Dicoding: Belajar Machine Learning", minGpa: 0, tags: ["AI", "Indonesia"], url: "https://dicoding.com/learning/machine-learning" }
    ],
    competitions: [
        { id: "cmp1", title: "Gemastik 2026 (Programming)", minGpa: 3.0, tags: ["Software Engineer", "Tech", "Indonesia"], url: "https://gemastik.kemdikbud.go.id" },
        { id: "cmp2", title: "PKM-KC (Karsa Cipta)", minGpa: 2.75, tags: ["Research", "Innovation", "Indonesia"], url: "https://simbelmawa.kemdikbud.go.id" }
    ],
    seminars: [
        { id: "s1", title: "Tech in Asia Jakarta Conference", minGpa: 0, tags: ["Networking", "Tech", "Indonesia"], url: "https://techinasia.com/jakarta" },
        { id: "s2", title: "Kampus Merdeka Tech Talk", minGpa: 0, tags: ["Career", "Indonesia"], url: "https://kampusmerdeka.kemdikbud.go.id" }
    ]
};

async function autoSeedDatabase() {
    if (!db) return;
    try {
        const electivesSnapshot = await db.collection("electives").get();
        if (electivesSnapshot.empty) {
            console.log("🌱 Database is empty! Auto-seeding mock data now...");
            const batch = db.batch();

            for (const [category, items] of Object.entries(MOCK_DATA)) {
                for (const item of items) {
                    const docRef = db.collection(category).doc(item.id);
                    batch.set(docRef, item);
                }
            }
            await batch.commit();
            console.log("✅ Auto-seeding complete!");
        } else {
            console.log("✅ Database already has data. Skipping auto-seed.");
        }
    } catch (e) {
        console.error("Error auto-seeding:", e);
    }
}

const MODEL_NAME = 'Qwen2-1.5B-Instruct';

function generateToken() {
    return crypto.randomBytes(16).toString('hex');
}

const SKILL_LIBRARY = {
    "information systems": {
        core: [
            "Web Design & Frontend (HTML, CSS, JS)",
            "SQL & Database Design",
            "Object-Oriented Programming",
            "Systems Analysis & Design",
            "Data Structures & Algorithms",
            "Business Process Modeling",
            "Enterprise Systems (ERP) Basics",
            "IT Project Management"
        ],
        concentrations: {
            "data science": ["Python for Data Analysis", "Statistics & Probability", "Machine Learning Fundamentals", "Data Visualization"],
            "cyber security": ["Network Security Fundamentals", "Ethical Hacking Basics", "Cryptography Essentials", "Security Risk Management"],
            "software engineering": ["Software Design Patterns", "Version Control (Git)", "Software Testing & QA", "Agile/Scrum Practices"]
        }
    },
    "computer science": {
        core: [
            "Programming Fundamentals (Python/Java/C++)",
            "Data Structures & Algorithms",
            "SQL & Database Systems",
            "Operating Systems Concepts",
            "Computer Networks",
            "Software Engineering Principles",
            "Web Design & Frontend (HTML, CSS, JS)",
            "Version Control (Git)"
        ],
        concentrations: {
            "artificial intelligence": ["Machine Learning Fundamentals", "Deep Learning Basics", "Python for AI", "Linear Algebra for ML"],
            "data science": ["Python for Data Analysis", "Statistics & Probability", "Data Visualization", "Big Data Tools"],
            "cyber security": ["Network Security Fundamentals", "Ethical Hacking Basics", "Cryptography Essentials"]
        }
    },
    "business": {
        core: [
            "Financial Accounting",
            "Marketing Fundamentals",
            "Business Statistics",
            "Corporate Strategy",
            "Excel & Spreadsheet Modeling",
            "Business Communication",
            "Microeconomics",
            "Operations Management"
        ],
        concentrations: {
            "finance": ["Corporate Finance", "Financial Modeling", "Investment Analysis", "Valuation Basics"],
            "marketing": ["Digital Marketing", "Consumer Behavior", "Brand Management", "Marketing Analytics"]
        }
    },
    "management": {
        core: [
            "Financial Accounting",
            "Marketing Fundamentals",
            "Business Statistics",
            "Corporate Strategy",
            "Excel & Spreadsheet Modeling",
            "Business Communication",
            "Organizational Behavior",
            "Operations Management"
        ],
        concentrations: {}
    },
    "international relations": {
        core: [
            "Diplomatic Communication",
            "International Law Basics",
            "Political Economy",
            "Research & Policy Writing",
            "Negotiation Skills",
            "Comparative Politics",
            "Global History",
            "Foreign Language Proficiency"
        ],
        concentrations: {
            "diplomacy": ["UN Systems & Protocol", "Public Speaking for Diplomats"],
        }
    },
    "civil engineering": {
        core: [
            "Structural Analysis",
            "AutoCAD & Technical Drawing",
            "Construction Materials",
            "Surveying Fundamentals",
            "Geotechnical Engineering Basics",
            "Fluid Mechanics",
            "Project Management for Construction",
            "Building Codes & Standards"
        ],
        concentrations: {
            "structural": ["Advanced Structural Design", "Seismic Design Principles"],
            "urban": ["Urban Planning Fundamentals", "Transportation Engineering"]
        }
    },
    "law": {
        core: [
            "Legal Research & Writing",
            "Indonesian Civil & Criminal Procedure",
            "Contract Drafting",
            "Legal Argumentation & Mooting",
            "Constitutional Law Fundamentals",
            "Legal English",
            "Case Analysis (Briefing)"
        ],
        concentrations: {
            "corporate": ["Corporate & Business Law", "Mergers & Acquisitions Basics"],
            "human rights": ["International Human Rights Law", "Public Interest Advocacy"]
        }
    },
    "engineering": {
        core: [
            "Engineering Mathematics",
            "CAD & Technical Drawing",
            "Engineering Mechanics",
            "Programming for Engineers (MATLAB/Python)",
            "Materials Science Basics",
            "Project Management for Engineers",
            "Technical Report Writing",
            "Safety & Quality Standards (K3)"
        ],
        concentrations: {
            "mechanical": ["Thermodynamics", "Machine Design"],
            "electrical": ["Circuit Analysis", "Control Systems"]
        }
    },
    "communication": {
        core: [
            "Public Speaking & Presentation",
            "Writing for Media (News & Feature)",
            "Digital Content Creation",
            "Media Ethics & Law",
            "Photography & Videography Basics",
            "Social Media Strategy",
            "Public Relations Fundamentals",
            "Communication Research Methods"
        ],
        concentrations: {
            "broadcasting": ["Broadcast Journalism", "Video Editing"],
            "public relations": ["Crisis Communication", "Corporate PR Strategy"]
        }
    }
};

const GENERIC_SKILLS = [
    "Academic Research & Writing",
    "Critical Thinking",
    "Data Literacy Basics",
    "Time Management & Study Skills"
];

function findSkillLibraryKey(major) {
    if (!major) return null;
    const m = major.toLowerCase();
    return Object.keys(SKILL_LIBRARY).find(key => m.includes(key)) || null;
}

function generateSkillRoadmap(major, concentration) {
    const key = findSkillLibraryKey(major);
    const lib = key ? SKILL_LIBRARY[key] : null;
    let skills = lib ? [...lib.core] : [...GENERIC_SKILLS];

    if (lib && concentration && concentration !== 'None') {
        const concLower = concentration.toLowerCase();
        const concKey = Object.keys(lib.concentrations || {}).find(k => concLower.includes(k));
        if (concKey) skills = skills.concat(lib.concentrations[concKey]);
    }

    return skills.map(title => ({
        id: 'skill-' + crypto.randomBytes(4).toString('hex'),
        title,
        category: 'Core Skill',
        completed: false,
        source: 'auto'
    }));
}

app.post('/api/register', async (req, res) => {
    if (!db) return res.status(500).json({ error: "Firebase not configured." });
    try {
        const { email, password, major, semester, gpaHistory, concentration, interests, goal } = req.body;

        let avgGpa = 0;
        if (gpaHistory && gpaHistory.length > 0) {
            const sum = gpaHistory.reduce((a, b) => a + parseFloat(b), 0);
            avgGpa = sum / gpaHistory.length;
        }

        const token = generateToken();
        const userData = {
            email, password, major, semester,
            gpaHistory: gpaHistory || [],
            gpa: avgGpa.toFixed(2),
            concentration: concentration || 'None',
            interests: interests || ['General'],
            goal: goal || 'Undecided',
            roadmap: generateSkillRoadmap(major, concentration)
        };

        await db.collection("users").doc(token).set(userData);

        res.json({ token, user: userData });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

app.post('/api/login', async (req, res) => {
    if (!db) return res.status(500).json({ error: "Firebase not configured." });
    try {
        const { email, password } = req.body;
        const usersSnap = await db.collection("users").where("email", "==", email).get();

        let foundUser = null;
        let foundToken = null;

        usersSnap.forEach(doc => {
            const data = doc.data();
            if (data.password === password) {
                foundUser = data;
                foundToken = doc.id;
            }
        });

        if (foundUser) {
            res.json({ token: foundToken, user: foundUser });
        } else {
            res.status(401).json({ error: "Invalid email or password" });
        }
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

app.get('/api/user', async (req, res) => {
    if (!db) return res.status(500).json({ error: "Firebase not configured." });
    try {
        const token = req.headers.authorization;
        if (!token) return res.status(401).json({ error: "Unauthorized" });

        const userDoc = await db.collection("users").doc(token).get();
        if (!userDoc.exists) return res.status(401).json({ error: "Unauthorized" });

        res.json({ user: userDoc.data() });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

app.post('/api/roadmap', async (req, res) => {
    if (!db) return res.status(500).json({ error: "Firebase not configured." });
    try {
        const token = req.headers.authorization;
        if (!token) return res.status(401).json({ error: "Unauthorized" });

        const userRef = db.collection("users").doc(token);
        const userDoc = await userRef.get();
        if (!userDoc.exists) return res.status(401).json({ error: "Unauthorized" });

        const user = userDoc.data();
        const { item, action } = req.body;

        if (action === 'add') {
            if (!user.roadmap.find(i => i.id === item.id)) {
                user.roadmap.push({ ...item, completed: false });
            }
        } else if (action === 'complete') {
            const existing = user.roadmap.find(i => i.id === item.id);
            if (existing) existing.completed = true;
        } else if (action === 'uncomplete') {
            const existing = user.roadmap.find(i => i.id === item.id);
            if (existing) existing.completed = false;
        } else if (action === 'remove') {
            user.roadmap = user.roadmap.filter(i => i.id !== item.id);
        } else if (action === 'regenerate') {
            user.roadmap = generateSkillRoadmap(user.major, user.concentration);
        }

        await userRef.update({ roadmap: user.roadmap });
        res.json({ roadmap: user.roadmap });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

async function getActivitiesFromDB(profile, category) {
    if (!db) return [];
    const snapshot = await db.collection(category).get();
    const data = snapshot.docs.map(doc => doc.data());

    const major = profile.major.toLowerCase();
    const concentration = (profile.concentration || "").toLowerCase();
    const interests = profile.interests.map(i => i.toLowerCase());

    return data.filter(item => {
        if (parseFloat(profile.gpa) < item.minGpa) return false;

        const tags = item.tags.map(t => t.toLowerCase());

        return (
            tags.some(tag => major.includes(tag)) ||
            tags.some(tag => concentration.includes(tag)) ||
            tags.some(tag => interests.includes(tag))
        );
    });
}

app.post('/api/plan', async (req, res) => {
    if (!db) return res.status(500).json({ error: "Firebase not configured." });
    try {
        const token = req.headers.authorization;
        if (!token) return res.status(401).json({ error: "Unauthorized" });

        const userDoc = await db.collection("users").doc(token).get();
        if (!userDoc.exists) return res.status(401).json({ error: "Unauthorized" });

        const user = userDoc.data();
        const { question } = req.body;
        let roadmap = user.roadmap || [];

        const q = question.toLowerCase();

        const recommended = {};

        if (q.includes("seminar")) {
            recommended.seminars = await getActivitiesFromDB(user, "seminars");
        }

        if (q.includes("competition")) {
            recommended.competitions = await getActivitiesFromDB(user, "competitions");
        }

        if (q.includes("elective")) {
            recommended.electives = await getActivitiesFromDB(user, "electives");
        }

        if (q.includes("cert")) {
            recommended.certifications = await getActivitiesFromDB(user, "certifications");
        }

        const roadmapText = roadmap.length
            ? roadmap.map(r => `- ${r.title} [${r.completed ? 'mastered' : 'not yet mastered'}]`).join('\n')
            : '(empty)';

        const contextData = `
Student Profile:
- Email: ${user.email}
- Major: ${user.major} (${user.concentration})
- Semester: ${user.semester}, GPA: ${user.gpa}
- Interests: ${user.interests.join(', ')}
- Goal: ${user.goal}

Student's Skill Roadmap (the things they must MASTER for their major, auto-generated at registration):
${roadmapText}

Optional Extracurricular Recommendations (electives, certs, competitions, seminars) — these are NOT part of the roadmap, only mention them as extra suggestions:
${JSON.stringify(recommended, null, 2)}
        `;

        const prompt = `
You are an expert AI University Planner acting exactly like a Gen Z counselor.
You have the following student context:
${contextData}

Student asked: "${question}"

Write a concise, friendly, and highly encouraging response. Use Gen Z slang and emojis naturally.
You may mention 1-2 extracurricular recommendations from the list above if relevant, but they are optional extras, NOT roadmap skills.

Separately, the student can ask you to update their Skill Roadmap directly (e.g. "add Node.js to my roadmap", "I already know SQL, mark it done", "remove statistics, I'm not doing that concentration anymore"). ONLY when the student's message clearly asks for such a change, append one line PER change at the very end of your reply, formatted EXACTLY like this and nothing else on that line:
ROADMAP_ACTION: add | Skill Name
ROADMAP_ACTION: remove | Skill Name
ROADMAP_ACTION: complete | Skill Name
ROADMAP_ACTION: uncomplete | Skill Name

Do not invent changes the student didn't ask for, and never turn an extracurricular recommendation into a ROADMAP_ACTION.
`;

        const llmResponse = await fetch('http://localhost:4891/v1/chat/completions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                model: MODEL_NAME,
                messages: [
                    { role: 'system', content: 'You are a helpful, enthusiastic, Gen-Z styled university counselor who can also manage the student\'s skill roadmap when asked.' },
                    { role: 'user', content: prompt }
                ],
                temperature: 0.7,
                max_tokens: 350
            })
        });

        if (!llmResponse.ok) {
            const text = await llmResponse.text();
            throw new Error(`GPT4All ${llmResponse.status}`);
        }

        const completion = await llmResponse.json();
        const rawReply = completion.choices[0].message.content;

        const actionRegex = /ROADMAP_ACTION:\s*(add|remove|complete|uncomplete)\s*\|\s*(.+)/gi;
        const actions = [];
        let match;
        while ((match = actionRegex.exec(rawReply)) !== null) {
            actions.push({ action: match[1].toLowerCase(), title: match[2].trim() });
        }
        const cleanReply = rawReply.replace(actionRegex, '').trim();

        for (const act of actions) {
            const titleLower = act.title.toLowerCase();
            if (act.action === 'add') {
                const exists = roadmap.some(r => r.title.toLowerCase() === titleLower);
                if (!exists) {
                    roadmap.push({
                        id: 'skill-' + crypto.randomBytes(4).toString('hex'),
                        title: act.title,
                        category: 'Core Skill',
                        completed: false,
                        source: 'chat'
                    });
                }
            } else if (act.action === 'remove') {
                roadmap = roadmap.filter(r => r.title.toLowerCase() !== titleLower);
            } else if (act.action === 'complete') {
                roadmap = roadmap.map(r => r.title.toLowerCase() === titleLower ? { ...r, completed: true } : r);
            } else if (act.action === 'uncomplete') {
                roadmap = roadmap.map(r => r.title.toLowerCase() === titleLower ? { ...r, completed: false } : r);
            }
        }

        if (actions.length > 0) {
            await db.collection("users").doc(token).update({ roadmap });
        }

        res.json({
            reply: cleanReply,
            structured_recommendations: recommended,
            roadmap,
            roadmap_changed: actions.length > 0
        });

    } catch (error) {
        console.error("Error generating plan:", error);
        res.status(500).json({ error: "Error contacting LLM or Database." });
    }
});

const PORT = 3000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
