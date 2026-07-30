let authToken = localStorage.getItem('uniPlannerToken');
let currentUser = null;
let progressChartInstance = null;
let gpaChartInstance = null;

const authSection = document.getElementById('auth-section');
const dashSection = document.getElementById('dashboard-section');
const loginForm = document.getElementById('login-form');
const regForm = document.getElementById('register-form');

document.getElementById('show-register').onclick = (e) => { e.preventDefault(); loginForm.style.display = 'none'; regForm.style.display = 'block'; };
document.getElementById('show-login').onclick = (e) => { e.preventDefault(); regForm.style.display = 'none'; loginForm.style.display = 'block'; };

async function apiCall(endpoint, method = 'GET', body = null) {
    const headers = { 'Content-Type': 'application/json' };
    if (authToken) headers['Authorization'] = authToken;
    
    const options = { method, headers };
    if (body) options.body = JSON.stringify(body);
    
    const res = await fetch(`http://localhost:3000${endpoint}`, options);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'API Error');
    return data;
}

document.getElementById('login-btn').onclick = async () => {
    try {
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;
        const data = await apiCall('/api/login', 'POST', { email, password });
        finishAuth(data.token, data.user);
    } catch (e) { alert(e.message); }
};

document.getElementById('register-btn').onclick = async () => {
    try {
        const email = document.getElementById('reg-email').value;
        const password = document.getElementById('reg-password').value;
        const major = document.getElementById('reg-major').value;
        const concentration = document.getElementById('reg-concentration').value;
        const semester = parseInt(document.getElementById('reg-semester').value);
        const interests = document.getElementById('reg-interests').value.split(',').map(i=>i.trim());
        const goal = document.getElementById('reg-goal').value;
        
        const gpaHistoryStr = document.getElementById('reg-gpa-history').value;
        const gpaHistory = gpaHistoryStr ? gpaHistoryStr.split(',').map(v => parseFloat(v.trim())) : [];

        const data = await apiCall('/api/register', 'POST', {
            email, password, major, concentration, semester, gpaHistory, interests, goal
        });
        finishAuth(data.token, data.user);
    } catch (e) { alert(e.message); }
};

document.getElementById('logout-btn').onclick = () => {
    localStorage.removeItem('uniPlannerToken');
    window.location.reload();
};

function finishAuth(token, user) {
    authToken = token;
    localStorage.setItem('uniPlannerToken', token);
    currentUser = user;
    authSection.style.display = 'none';
    dashSection.style.display = 'block';
    loadDashboard();
}

window.onload = async () => {
    if (authToken) {
        try {
            const data = await apiCall('/api/user');
            finishAuth(authToken, data.user);
        } catch (e) {
            localStorage.removeItem('uniPlannerToken');
        }
    }
};

function loadDashboard() {
    document.getElementById('dash-greeting').textContent = `Hi, ${currentUser.email.split('@')[0]}! 👋`;
    let majorText = currentUser.major;
    if (currentUser.concentration && currentUser.concentration !== 'None') {
        majorText += ` (${currentUser.concentration})`;
    }
    document.getElementById('dash-major-info').textContent = `${majorText} • Sem ${currentUser.semester} • Avg GPA: ${currentUser.gpa}`;
    
    renderRoadmap();
    renderCharts();
}

function renderRoadmap() {
    const list = document.getElementById('my-roadmap-list');
    list.innerHTML = '';

    if (!currentUser.roadmap || currentUser.roadmap.length === 0) {
        list.innerHTML = '<p style="color:var(--text-muted); font-size:0.9rem;">No skills yet — try "🔄 Regenerate" or ask the AI to add one!</p>';
        return;
    }

    currentUser.roadmap.forEach(item => {
        const div = document.createElement('div');
        div.className = `roadmap-item ${item.completed ? 'done' : ''}`;
        const sourceBadge = item.source === 'chat'
            ? '<span class="tag" title="Added via AI chat">💬 via chat</span>'
            : '<span class="tag" title="Auto-generated from your major">🎯 core</span>';
        div.innerHTML = `
            <input type="checkbox" class="roadmap-checkbox" ${item.completed ? 'checked' : ''} onchange="toggleRoadmapItem('${item.id}', this.checked)">
            <span class="roadmap-title">${item.title}</span>
            ${sourceBadge}
            <button class="secondary-btn" style="padding:0.2rem 0.5rem; font-size:0.8rem;" onclick="removeRoadmapItem('${item.id}')">✕</button>
        `;
        list.appendChild(div);
    });
}

window.regenerateRoadmap = async () => {
    try {
        const data = await apiCall('/api/roadmap', 'POST', { action: 'regenerate', item: { id: null } });
        currentUser.roadmap = data.roadmap;
        renderRoadmap();
        renderCharts();
    } catch (e) { alert('Error regenerating roadmap'); }
};

window.toggleRoadmapItem = async (id, isCompleted) => {
    const item = currentUser.roadmap.find(i => i.id === id);
    if (!item) return;
    try {
        const data = await apiCall('/api/roadmap', 'POST', { item, action: isCompleted ? 'complete' : 'uncomplete' });
        item.completed = isCompleted;
        renderRoadmap();
        renderCharts();
    } catch (e) { console.error(e); }
};

window.removeRoadmapItem = async (id) => {
    try {
        const data = await apiCall('/api/roadmap', 'POST', { item: {id}, action: 'remove' });
        currentUser.roadmap = data.roadmap;
        renderRoadmap();
        renderCharts();
    } catch (e) { console.error(e); }
};

function renderCharts() {
    const completed = currentUser.roadmap.filter(i => i.completed).length;
    const pending = currentUser.roadmap.length - completed;
    
    const ctxProg = document.getElementById('progressChart').getContext('2d');
    if (progressChartInstance) progressChartInstance.destroy();
    progressChartInstance = new Chart(ctxProg, {
        type: 'doughnut',
        data: {
            labels: ['Completed', 'Pending'],
            datasets: [{
                data: currentUser.roadmap.length ? [completed, pending] : [0, 1],
                backgroundColor: ['#00ff88', '#2a2a35'],
                borderWidth: 0
            }]
        },
        options: { plugins: { legend: { labels: { color: '#fff' } } }, maintainAspectRatio: false }
    });

    const labels = currentUser.gpaHistory.map((_, i) => `Sem ${i+1}`);
    const ctxGpa = document.getElementById('gpaChart').getContext('2d');
    if (gpaChartInstance) gpaChartInstance.destroy();
    
    if (currentUser.gpaHistory.length > 0) {
        gpaChartInstance = new Chart(ctxGpa, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'GPA',
                    data: currentUser.gpaHistory,
                    borderColor: '#00e5ff',
                    tension: 0.3,
                    fill: false
                }]
            },
            options: { 
                plugins: { legend: { labels: { color: '#fff' } } },
                scales: { 
                    y: { min: 0, max: 4.0, ticks: { color: '#a1a1aa' } },
                    x: { ticks: { color: '#a1a1aa' } }
                },
                maintainAspectRatio: false
            }
        });
    }
}

const chatBox = document.getElementById('chat-box');
const questionInput = document.getElementById('question');
const sendBtn = document.getElementById('send-btn');
const recsSection = document.getElementById('recommendations-section');
const recsGrid = document.getElementById('recs-grid');

function addMessage(text, sender) {
    const msg = document.createElement('div');
    msg.className = `msg ${sender}`;
    msg.textContent = text;
    chatBox.appendChild(msg);
    chatBox.scrollTop = chatBox.scrollHeight;
}

function renderCards(structuredData) {
    recsGrid.innerHTML = '';
    let hasItems = false;
    
    for (const [category, items] of Object.entries(structuredData)) {
        items.forEach(item => {
            hasItems = true;
            const card = document.createElement('div');
            card.className = 'card';
            
            const catName = category.charAt(0).toUpperCase() + category.slice(1);
            let tagsHtml = item.tags.map(tag => `<span class="tag">${tag}</span>`).join('');

            card.innerHTML = `
                <div>
                    <span class="category">${catName}</span>
                    <h3>${item.title}</h3>
                    <div>${tagsHtml}</div>
                </div>
                <div class="card-actions">
                    ${item.url ? `<button class="link-btn" onclick="window.open('${item.url}', '_blank')">Link ↗</button>` : ''}
                </div>
            `;
            recsGrid.appendChild(card);
        });
    }
    recsSection.style.display = hasItems ? 'block' : 'none';
}

async function handleSend() {
    const question = questionInput.value.trim();
    if (!question) return;
    
    addMessage(question, 'user');
    questionInput.value = '';
    questionInput.disabled = true; sendBtn.disabled = true;
    
    const typingId = 'typing-' + Date.now();
    addMessage('Thinking... 💭', 'bot');
    chatBox.lastChild.id = typingId;

    try {
        const data = await apiCall('/api/plan', 'POST', { question });
        document.getElementById(typingId).remove();
        addMessage(data.reply, 'bot');
        if (data.structured_recommendations) renderCards(data.structured_recommendations);
        if (data.roadmap) {
            currentUser.roadmap = data.roadmap;
            renderRoadmap();
            renderCharts();
            if (data.roadmap_changed) addMessage('✅ Updated your roadmap!', 'bot');
        }
    } catch (err) {
        document.getElementById(typingId).remove();
        addMessage('Yikes, something broke. Is the GPT4All API Server running? 💀', 'bot');
    } finally {
        questionInput.disabled = false; sendBtn.disabled = false; questionInput.focus();
    }
}

sendBtn.addEventListener('click', handleSend);
questionInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') handleSend(); });
