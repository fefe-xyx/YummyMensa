const steps = document.querySelectorAll(".profile-step");
const form = document.getElementById("profile-form");

const back = document.getElementById("back-btn");
const next = document.getElementById("next-btn");
const save = document.getElementById("save-btn");
const progress = document.getElementById("progress");

let currentStep = 0;

// Zeigt den aktuellen Schritt an
function showStep() {
    for (let i = 0; i < steps.length; i++) {
        steps[i].hidden = i !== currentStep;
    }

    progress.textContent = "Schritt " + (currentStep + 1) + " von 3";

    back.hidden = currentStep === 0;
    next.hidden = currentStep === 2;
    save.hidden = currentStep !== 2;
}

next.addEventListener("click", function () {
    currentStep++;
    showStep();
});

back.addEventListener("click", function () {
    currentStep--;
    showStep();
});

// Profil im Browser speichern
form.addEventListener("submit", function (event) {
    event.preventDefault();

    const data = new FormData(form);

    const profile = {
        diet: data.get("diet"),
        allergens: data.getAll("allergens"),
        status: data.get("status")
    };

    localStorage.setItem("yummyMensaProfile", JSON.stringify(profile));

    window.location.href = "menu.html";
});

// Gespeichertes Profil laden
const savedProfile = JSON.parse(localStorage.getItem("yummyMensaProfile"));

if (savedProfile) {
    document.querySelectorAll('input[name="diet"]').forEach(input => {
        input.checked = input.value === savedProfile.diet;
    });

    document.querySelectorAll('input[name="allergens"]').forEach(input => {
        input.checked = savedProfile.allergens.includes(input.value);
    });

    document.querySelectorAll('input[name="status"]').forEach(input => {
        input.checked = input.value === savedProfile.status;
    });
}

showStep();