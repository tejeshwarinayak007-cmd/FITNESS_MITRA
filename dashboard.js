const API_BASE = "http://localhost:5000/api";

document.addEventListener("DOMContentLoaded", () => {
    const token = localStorage.getItem('adminToken');
    if (!token) { window.location.href = "../admin-login/admin.html"; return; }

    document.getElementById('liveCalendarBadge').textContent = new Date().toLocaleDateString('en-US', {
        day: 'numeric', month: 'long', year: 'numeric'
    });

    fetchSystemDashboardTelemetry();
});

async function fetchSystemDashboardTelemetry() {
    try {
        const response = await fetch(`${API_BASE}/patients/directory`);
        const result = await response.json();

        if (result.success && result.data) {
            const registry = result.data;
            document.getElementById('totalPersonsValue').textContent = registry.length;

            let reportCountAccumulator = 0;
            let trackingListHTML = "";

            // Query profile arrays metrics individually to resolve totals dashboard representations
            for (let profile of registry) {
                const subRes = await fetch(`${API_BASE}/patients/profile/${profile._id}`);
                const profilePackage = await subRes.json();
                if (profilePackage.success && profilePackage.data.history) {
                    const logs = profilePackage.data.history;
                    reportCountAccumulator += logs.length;

                    if (logs.length > 0) {
                        const topLog = logs[0];
                        trackingListHTML += `
                            <tr>
                                <td style="font-weight:700; color:#1e293b;">${profile.name}</td>
                                <td>${topLog.bmi}</td>
                                <td>${topLog.weight} kg</td>
                                <td><span style="background:#ecfdf5; color:#059669; padding:0.25rem 0.6rem; border-radius:50px; font-size:0.75rem; font-weight:700;">${topLog.aiAnalysis.condition || 'Good'}</span></td>
                            </tr>
                        `;
                    }
                }
            }

            document.getElementById('totalReportsValue').textContent = reportCountAccumulator;
            if (trackingListHTML !== "") {
                document.getElementById('dashboardActivityTableHook').innerHTML = trackingListHTML;
            } else {
                document.getElementById('dashboardActivityTableHook').innerHTML = `<tr><td colspan="4" style="text-align:center; padding:2rem; color:#94a3b8;">No health scans submitted yet.</td></tr>`;
            }
        }
    } catch (err) {
        console.error("Dashboard reporting telemetry fault:", err);
    }
}

function handleSystemLogout() {
    localStorage.removeItem('adminToken');
    window.location.href = "../admin-login/admin.html";
}