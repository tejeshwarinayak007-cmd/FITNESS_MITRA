const API_BASE = "http://localhost:5000/api";
let systemCachedDirectoryMemory = [];

document.addEventListener("DOMContentLoaded", () => {
    if (!localStorage.getItem('adminToken')) { window.location.href = "../admin-login/admin.html"; return; }
    fetchCentralDirectoryDatabaseRecords();
});

async function fetchCentralDirectoryDatabaseRecords() {
    try {
        const response = await fetch(`${API_BASE}/patients/directory`);
        const result = await response.json();
        
        if (result.success && result.data) {
            systemCachedDirectoryMemory = result.data;
            renderDirectoryResultsDisplayDeck(systemCachedDirectoryMemory);
        } else {
            displayEmptyStateNotice("Directory array synchronization returned false parameters.");
        }
    } catch (err) {
        displayEmptyStateNotice("CRITICAL Framework Link Disconnected: Directory streams offline.");
    }
}

function renderDirectoryResultsDisplayDeck(array) {
    const deck = document.getElementById('profileGridAssemblyDeck');
    if (array.length === 0) {
        deck.innerHTML = `
            <div class="empty-state-placeholder-notice-block">
                <i class="fa-solid fa-magnifying-glass-minus"></i>
                <p>No health profile matches found inside systemic records directory maps.</p>
            </div>`;
        return;
    }

    deck.innerHTML = array.map(item => {
        const initials = item.name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0,2);
        return `
            <div class="profile-preview-card-item">
                <div>
                    <div class="card-top-identity-row">
                        <div class="card-monogram-circle">${initials}</div>
                        <div class="card-identity-text-lockup">
                            <h4>${item.name}</h4>
                            <p><i class="fa-solid fa-phone" style="font-size:10px; marginRight:4px;"></i> +91 ${item.phone}</p>
                        </div>
                    </div>
                    <div class="card-middle-metrics-badges-line">
                        <span>Age: <strong>${item.age}</strong></span>
                        <span class="goal-badge">${item.goal}</span>
                    </div>
                </div>
                <a href="../profile/profile.html?id=${item._id}" class="profile-routing-action-link">Open Diagnostic Profile File</a>
            </div>
        `;
    }).join('');
}

function executeLiveDatabaseQueryFilter(textString) {
    const cleanString = textString.toLowerCase().trim();
    if (!cleanString) {
        renderDirectoryResultsDisplayDeck(systemCachedDirectoryMemory);
        return;
    }
    const filteredArray = systemCachedDirectoryMemory.filter(p => 
        p.name.toLowerCase().includes(cleanString) || p.phone.includes(cleanString)
    );
    renderDirectoryResultsDisplayDeck(filteredArray);
}

function displayEmptyStateNotice(messageText) {
    document.getElementById('profileGridAssemblyDeck').innerHTML = `
        <div class="empty-state-placeholder-notice-block">
            <i class="fa-solid fa-triangle-exclamation"></i>
            <p>${messageText}</p>
        </div>`;
}

function handleSystemLogout() {
    localStorage.removeItem('adminToken');
    window.location.href = "../admin-login/admin.html";
}
