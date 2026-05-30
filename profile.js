const API_BASE = "http://localhost:5000/api";
let weightProgressChartInstance = null;
let bmiProgressChartInstance = null;

document.addEventListener("DOMContentLoaded", () => {
    if (!localStorage.getItem('adminToken')) { window.location.href = "../admin-login/admin.html"; return; }
    
    const URLParams = new URLSearchParams(window.location.search);
    const activeProfileID = URLParams.get('id');

    if (activeProfileID) {
        fetchAccountProfileComprehensiveDataset(activeProfileID);
    } else {
        alert("Parameters structurally invalid or profile targeting unallocated.");
        window.location.href = "../search-person/search-person.html";
    }
});

async function fetchAccountProfileComprehensiveDataset(id) {
    try {
        const response = await fetch(`${API_BASE}/patients/profile/${id}`);
        const result = await response.json();

        if (result.success && result.data) {
            const { patient, history } = result.data;
            renderMasterProfileCardBrief(patient, id);
            
            if (history && history.length > 0) {
                const recentLog = history[0];
                renderVitalsOverviewLedgers(recentLog);
                renderTimelineNodesListChrono(history);
                renderAISmartAnalysisReport(recentLog);
                initializeTrendLineDiagrams(history);
            }
        }
    } catch (err) {
        console.error("Critical mapping read errors parsing object files:", err);
    }
}

function renderMasterProfileCardBrief(patient, id) {
    const initials = patient.name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0,2);
    document.getElementById('briefCardLoaderPlaceholder').innerHTML = `
        <div style="display: flex; align-items: center; gap: 1.5rem;">
            <div class="identity-monogram-badge-box">${initials}</div>
            <div class="brief-text-lockup-meta">
                <h2>${patient.name}</h2>
                <p><i class="fa-solid fa-phone"></i> +91 ${patient.phone} &bull; Age: ${patient.age} &bull; DOB: ${patient.dob}</p>
                <span class="core-goal-badge-display">${patient.goal}</span>
            </div>
        </div>
        <button onclick="deleteAccountRecordProfile('${id}')" class="purge-account-profile-trigger-btn"><i class="fa-regular fa-trash-can"></i> Delete Profile File</button>
    `;
}

function renderVitalsOverviewLedgers(log) {
    document.getElementById('vitalCoreIndexHook').innerHTML = `
        <li><span>Height:</span> <strong>${log.height} cm</strong></li>
        <li><span>Weight:</span> <strong>${log.weight} kg</strong></li>
        <li><span>Computed BMI:</span> <strong>${log.bmi}</strong></li>
    `;
    document.getElementById('vitalFatIndexHook').innerHTML = `
        <li><span>Body Fat:</span> <strong>${log.bodyFat}%</strong></li>
        <li><span>Visceral Fat:</span> <strong>Level ${log.visceralFat}</strong></li>
        <li><span>Subcutaneous Fat:</span> <strong>${log.subFat}%</strong></li>
    `;
    document.getElementById('vitalMetabolicIndexHook').innerHTML = `
        <li><span>Basal Metabolic Rate:</span> <strong>${log.bmr} kcal</strong></li>
        <li><span>Skeletal Muscle:</span> <strong>${log.muscle}%</strong></li>
        <li><span>Biological Body Age:</span> <strong>${log.bodyAge} Years</strong></li>
    `;
}

function renderTimelineNodesListChrono(historyArray) {
    document.getElementById('timelineNodesChronologyHook').innerHTML = historyArray.map(log => `
        <div class="timeline-log-row-node">
            <div class="node-circle-marker"></div>
            <span>${log.date}</span>
            <h6>Metric Scan Logged</h6>
            <p>Weight record quantified at ${log.weight} kg with a corresponding BMI calculation of ${log.bmi}.</p>
        </div>
    `).join('');
}

function renderAISmartAnalysisReport(log) {
    const ai = log.aiAnalysis;
    document.getElementById('aiHealthScoreHookValue').textContent = ai.healthScore;
    document.getElementById('aiConditionStatusHeader').textContent = ai.condition;
    document.getElementById('aiFatDistText').textContent = ai.fatDistribution;
    document.getElementById('aiProteinText').textContent = ai.proteinStatus;
    document.getElementById('aiIronText').textContent = ai.ironStatus;
    
    document.getElementById('aiFoodsBulletHook').innerHTML = ai.foods.map(f => `<li>${f}</li>`).join('');
    document.getElementById('aiDietStrategyText').textContent = ai.dietRecommendation;
}

function initializeTrendLineDiagrams(historyArray) {
    const cleanHistory = [...historyArray].reverse(); // Read sequentially forward
    const dateLabels = cleanHistory.map(l => l.date.substring(0, 6));
    const weightData = cleanHistory.map(l => l.weight);
    const bmiData = cleanHistory.map(l => l.bmi);

    const weightCtx = document.getElementById('profileWeightTrendsCanvas').getContext('2m');
    const bmiCtx = document.getElementById('profileBMITrendsCanvas').getContext('2m');

    if(weightProgressChartInstance) weightProgressChartInstance.destroy();
    if(bmiProgressChartInstance) bmiProgressChartInstance.destroy();

    weightProgressChartInstance = new Chart(weightCtx, {
        type: 'line',
        data: {
            labels: dateLabels,
            datasets: [{ label: 'Weight Timeline (kg)', data: weightData, borderColor: '#2563eb', backgroundColor: 'transparent', tension: 0.2, borderWidth: 3 }]
        },
        options: { responsive: true, maintainAspectRatio: false }
    });

    bmiProgressChartInstance = new Chart(bmiCtx, {
        type: 'line',
        data: {
            labels: dateLabels,
            datasets: [{ label: 'BMI Path Continuum', data: bmiData, borderColor: '#10b981', backgroundColor: 'transparent', tension: 0.2, borderWidth: 3 }]
        },
        options: { responsive: true, maintainAspectRatio: false }
    });
}

function switchActiveProfileViewTab(targetPanelId, elementRef) {
    document.querySelectorAll('.view-panel-container').forEach(p => p.classList.add('invisible-block-element'));
    document.querySelectorAll('.view-tab-trigger').forEach(t => t.classList.remove('active-tab-accent'));

    document.getElementById(targetPanelId).classList.remove('invisible-block-element');
    elementRef.classList.add('active-tab-accent');
}

async function deleteAccountRecordProfile(id) {
    if (confirm("Purge account metrics maps file mapping streams permanently from structural databases?")) {
        try {
            const response = await fetch(`${API_BASE}/patients/profile/${id}`, { method: 'DELETE' });
            const result = await response.json();
            if (result.success) {
                alert("Profile and associated database reports successfully removed.");
                window.location.href = "../search-person/search-person.html";
            }
        } catch (err) {
            alert("Delete execution failure sequence triggered.");
        }
    }
}

function handleSystemLogout() {
    localStorage.removeItem('adminToken');
    window.location.href = "../admin-login/admin.html";
}