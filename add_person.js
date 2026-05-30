const API_BASE = "http://localhost:5000/api";

document.addEventListener("DOMContentLoaded", () => {
    if (!localStorage.getItem('adminToken')) { window.location.href = "../admin-login/admin.html"; return; }

    // Automatic structural link calculation mappings bound onto biological field changes
    const heightInput = document.getElementById('mHeight');
    const weightInput = document.getElementById('mWeight');
    
    const triggerBMICalc = () => {
        const h = parseFloat(heightInput.value);
        const w = parseFloat(weightInput.value);
        if (h > 0 && w > 0) {
            const bmi = (w / ((h / 100) ** 2)).toFixed(1);
            document.getElementById('mBmi').value = bmi;
        }
    };

    heightInput.addEventListener('input', triggerBMICalc);
    weightInput.addEventListener('input', triggerBMICalc);
});

document.getElementById('masterFormMetricProcessor').addEventListener('submit', async (e) => {
    e.preventDefault();

    const payload = {
        name: document.getElementById('pName').value,
        phone: document.getElementById('pPhone').value,
        age: parseInt(document.getElementById('pAge').value),
        gender: document.getElementById('pGender').value,
        dob: document.getElementById('pDob').value,
        profession: document.getElementById('pProfession').value,
        goal: document.getElementById('pGoal').value,
        address: document.getElementById('pAddress').value,
        height: parseFloat(document.getElementById('mHeight').value),
        weight: parseFloat(document.getElementById('mWeight').value),
        bodyFat: parseFloat(document.getElementById('mBodyFat').value),
        visceralFat: parseInt(document.getElementById('mVisFat').value),
        bmr: parseInt(document.getElementById('mBmr').value),
        muscle: parseFloat(document.getElementById('mMuscle').value),
        bodyAge: parseInt(document.getElementById('mBodyAge').value),
        subFat: parseFloat(document.getElementById('mSubFat').value)
    };

    try {
        const response = await fetch(`${API_BASE}/patients/add`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const result = await response.json();

        if (result.success) {
            triggerSuccessToastNotification();
            document.getElementById('masterFormMetricProcessor').reset();
        } else {
            alert(result.message || "Execution verification blocked inside schema filters.");
        }
    } catch (err) {
        alert("CRITICAL: Failed tracking pipeline configuration targets.");
    }
});

function triggerSuccessToastNotification() {
    const toast = document.getElementById('successToastNotificationBox');
    toast.classList.add('toast-active');
    setTimeout(() => {
        toast.classList.remove('toast-active');
    }, 3500);
}

function handleSystemLogout() {
    localStorage.removeItem('adminToken');
    window.location.href = "../admin-login/admin.html";
}