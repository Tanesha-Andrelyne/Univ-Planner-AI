const fs = require('fs');
const { initializeApp, cert } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');

const serviceAccountPath = './serviceAccountKey.json';

if (!fs.existsSync(serviceAccountPath)) {
    console.error("❌ serviceAccountKey.json not found!");
    process.exit(1);
}

const serviceAccount = require(serviceAccountPath);
initializeApp({
    credential: cert(serviceAccount)
});

const db = getFirestore();

const mockData = {
    electives: [
        { id: "e1", title: "Machine Learning 101", minGpa: 3.0, tags: ["Information Systems", "Informatics", "AI"] },
        { id: "e2", title: "Advanced Web Development", minGpa: 2.5, tags: ["Web Dev", "Tech", "Information Systems", "Informatics"] },
        { id: "e3", title: "Corporate Finance", minGpa: 2.8, tags: ["Business", "Finance"] },
        { id: "e4", title: "Strategic Marketing", minGpa: 2.5, tags: ["Business", "Marketing"] },
        { id: "e5", title: "Global Political Economy", minGpa: 3.0, tags: ["International Relations", "Politics"] },
        { id: "e6", title: "Diplomacy & Conflict Resolution", minGpa: 2.7, tags: ["International Relations", "Diplomacy"] },
        { id: "e7", title: "Structural Analysis II", minGpa: 2.8, tags: ["Civil Engineering", "Structures"] },
        { id: "e8", title: "Urban Planning & Transportation", minGpa: 2.5, tags: ["Civil Engineering", "Urban"] },
        { id: "e9", title: "International Human Rights Law", minGpa: 2.7, tags: ["Law", "Human Rights"] },
        { id: "e10", title: "Cyber Law & Data Privacy", minGpa: 2.5, tags: ["Law", "Tech"] },
        { id: "e11", title: "Renewable Energy Systems", minGpa: 2.8, tags: ["Engineering", "Sustainability"] },
        { id: "e12", title: "Manufacturing Processes", minGpa: 2.5, tags: ["Engineering", "Tech"] },
        { id: "e13", title: "Broadcast Journalism", minGpa: 2.5, tags: ["Communication", "Media"] },
        { id: "e14", title: "Public Relations & Corporate Communication", minGpa: 2.5, tags: ["Communication", "Business"] }
    ],
    certifications: [
        { id: "c1", title: "Google Cloud Certified Professional", minGpa: 0, tags: ["Cloud", "Tech", "Information Systems", "Informatics"], url: "https://cloud.google.com/certification" },
        { id: "c2", title: "Dicoding: Belajar Machine Learning", minGpa: 0, tags: ["AI", "Indonesia", "Information Systems", "Informatics"], url: "https://dicoding.com/learning/machine-learning" },
        { id: "c3", title: "HubSpot Digital Marketing Certification", minGpa: 0, tags: ["Business", "Marketing"], url: "https://academy.hubspot.com/" },
        { id: "c4", title: "CFA Level I Prep", minGpa: 3.2, tags: ["Business", "Finance"], url: "https://www.cfainstitute.org/" },
        { id: "c5", title: "UN Institute for Training and Research (UNITAR)", minGpa: 0, tags: ["International Relations", "Diplomacy"], url: "https://unitar.org/" },
        { id: "c6", title: "AutoCAD Certified Professional", minGpa: 0, tags: ["Civil Engineering", "Design"], url: "https://www.autodesk.com/certification" },
        { id: "c7", title: "PERADI Pendidikan Khusus Profesi Advokat (PKPA)", minGpa: 0, tags: ["Law", "Indonesia"], url: "https://www.peradi.or.id/" },
        { id: "c8", title: "PII Insinyur Profesional (IPP/IPM/IPU) Certification", minGpa: 0, tags: ["Engineering", "Civil Engineering", "Indonesia"], url: "https://pii.or.id/" },
        { id: "c9", title: "Google Digital Marketing & E-commerce Certificate", minGpa: 0, tags: ["Communication", "Marketing"], url: "https://grow.google/certificates/" }
    ],
    competitions: [
        { id: "cmp1", title: "Gemastik 2026 (Programming)", minGpa: 3.0, tags: ["Software Engineer", "Tech", "Information Systems", "Informatics"], url: "https://gemastik.kemdikbud.go.id" },
        { id: "cmp2", title: "PKM-KC (Karsa Cipta)", minGpa: 2.75, tags: ["Research", "Innovation", "Information Systems", "Informatics"], url: "https://simbelmawa.kemdikbud.go.id" },
        { id: "cmp3", title: "L'Oréal Brandstorm", minGpa: 0, tags: ["Business", "Marketing", "Innovation"], url: "https://brandstorm.loreal.com/" },
        { id: "cmp4", title: "HSBC Business Case Competition", minGpa: 3.2, tags: ["Business", "Finance"], url: "https://www.businesscase.hk/" },
        { id: "cmp5", title: "Harvard National Model United Nations (HNMUN)", minGpa: 3.0, tags: ["International Relations", "Diplomacy"], url: "https://hnmun.org/" },
        { id: "cmp6", title: "Balsa Wood Bridge Competition", minGpa: 0, tags: ["Civil Engineering", "Structures", "Indonesia"] },
        { id: "cmp7", title: "National Moot Court Competition (NMCC) ALSA Piala Mahkamah Agung", minGpa: 2.75, tags: ["Law", "Indonesia"], url: "https://www.alsa-indonesia.org/" },
        { id: "cmp8", title: "Kompetisi Debat Penegakan Hukum Pemilu (Bawaslu RI)", minGpa: 0, tags: ["Law", "Politics", "Indonesia"], url: "https://www.bawaslu.go.id/" },
        { id: "cmp9", title: "Kontes Robot Indonesia (KRI/KRAI)", minGpa: 0, tags: ["Engineering", "Tech", "Indonesia"], url: "https://kontesrobotindonesia.id/" },
        { id: "cmp10", title: "Indonesia Creative Journalism Competition (ICJC)", minGpa: 0, tags: ["Communication", "Media", "Indonesia"], url: "https://instiki.ac.id/" },
        { id: "cmp11", title: "National University Debating Championship (NUDC) & KDMI", minGpa: 0, tags: ["Debate", "Public Speaking", "Leadership", "Indonesia"], url: "https://daftarbpti.kemdikbud.go.id" }
    ],
    seminars: [
        { id: "s1", title: "Tech in Asia Jakarta Conference", minGpa: 0, tags: ["Networking", "Tech", "Information Systems", "Informatics"], url: "https://techinasia.com/jakarta" },
        { id: "s2", title: "Kampus Merdeka Tech Talk", minGpa: 0, tags: ["Career", "Information Systems", "Informatics"], url: "https://kampusmerdeka.kemdikbud.go.id" },
        { id: "s3", title: "Indonesian Economic Forum", minGpa: 0, tags: ["Business", "Economics", "Indonesia"], url: "https://indonesianeconomicforum.com/" },
        { id: "s4", title: "ASEAN Youth Diplomatic Summit", minGpa: 0, tags: ["International Relations", "ASEAN", "Indonesia"], url: "https://aseanyouth.net/" },
        { id: "s5", title: "Green Building Seminar Indonesia", minGpa: 0, tags: ["Civil Engineering", "Sustainability", "Indonesia"], url: "https://gbcindonesia.org/" },
        { id: "s6", title: "Hukumonline Legal Webinar Series", minGpa: 0, tags: ["Law", "Indonesia"], url: "https://www.hukumonline.com/" },
        { id: "s7", title: "Hari Pers Nasional (National Press Day)", minGpa: 0, tags: ["Communication", "Media", "Indonesia"], url: "https://www.pwi.or.id/" },
        { id: "s8", title: "AIESEC in Indonesia: Leadership Development & Global Volunteer", minGpa: 0, tags: ["Leadership", "General", "Indonesia"], url: "https://aiesec.or.id/" }
    ]
};

async function populate() {
    console.log("Populating Firestore with Expanded University Mock Data...");
    const batch = db.batch();
    
    for (const [collectionName, items] of Object.entries(mockData)) {
        for (const item of items) {
            const docRef = db.collection(collectionName).doc(item.id);
            batch.set(docRef, item);
            console.log(`✅ Queued ${item.title} to ${collectionName}`);
        }
    }
    
    await batch.commit();
    console.log("🎉 Database expanded successfully!");
    process.exit(0);
}

populate();
