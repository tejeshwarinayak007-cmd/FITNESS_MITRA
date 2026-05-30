const API_BASE = "http://localhost:5000/api";

document.getElementById('authSystemForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('adminEmail').value;
    const password = document.getElementById('adminPassword').value;

    try {
        const response = await fetch(`${API_BASE}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        const result = await response.json();

        if (result.success) {
            localStorage.setItem('adminToken', result.token);
            window.location.href = "../dashboard/dashboard.html";
        } else {
            alert(result.message || "Authentication Blocked.");
        }
    } catch (err) {
        alert("CRITICAL: Connection link to verification services dropped.");
    }
});

function togglePassVis() {
    const field = document.getElementById('adminPassword');
    const trigger = document.getElementById('eyeTrigger');
    if (field.type === "password") {
        field.type = "text";
        trigger.className = "fa-solid fa-eye-slash toggle-visibility-trigger";
    } else {
        field.type = "password";
        trigger.className = "fa-regular fa-eye toggle-visibility-trigger";
    }
}