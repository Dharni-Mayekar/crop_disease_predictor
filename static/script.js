document.addEventListener("DOMContentLoaded", () => {

const API = '';
let selectedFile = null;

// ✅ ELEMENTS
const uploadBtn = document.getElementById("uploadBtn");
const fileInput = document.getElementById("fileInput");
const previewImg = document.getElementById("previewImg");

// ── CLICK UPLOAD BUTTON ─────────────────────────
uploadBtn.addEventListener("click", () => {
    fileInput.click();
});

// ── FILE SELECT ─────────────────────────
fileInput.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (file) {
        handleFile(file);
    }
});

// ── DRAG & DROP ─────────────────────────
const zone = document.getElementById("uploadZone");

zone.addEventListener("dragover", (e) => {
    e.preventDefault();
});

zone.addEventListener("drop", (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) {
        handleFile(file);
    }
});

// ── HANDLE FILE ─────────────────────────
function handleFile(file) {
    selectedFile = file;

    const reader = new FileReader();
    reader.onload = (e) => {
        previewImg.src = e.target.result;
        show("previewSection");
        hide("resultCard");
    };
    reader.readAsDataURL(file);
}

// ── ANALYZE ─────────────────────────
document.getElementById("analyzeBtn").addEventListener("click", analyze);

async function analyze() {
    if (!selectedFile) {
        alert("Please select an image first");
        return;
    }

    const formData = new FormData();
    formData.append("image", selectedFile);

    show("loading");
    hide("resultCard");

    try {
        const res = await fetch(`/predict`, {
            method: "POST",
            body: formData
        });

        const data = await res.json();

        if (!res.ok) {
            alert("Error: " + (data.error || "Something went wrong"));
            return;
        }

        displayResult(data);
        show("resultCard");

    } catch (err) {
        alert("Cannot reach backend");
        console.error(err);
    } finally {
        hide("loading");
    }
}

// ── DISPLAY RESULT ─────────────────────────
function displayResult(data) {
    document.getElementById("diseaseName").textContent = data.disease.display_name;
    document.getElementById("cropTag").textContent = data.disease.crop;
    document.getElementById("description").textContent = data.disease.description;
    document.getElementById("treatment").textContent = data.disease.treatment;
    document.getElementById("confText").textContent = data.confidence + "%";

    document.getElementById("confFill").style.width = data.confidence + "%";
}

// ── RESET ─────────────────────────
document.getElementById("resetBtn").addEventListener("click", () => {
    selectedFile = null;
    previewImg.src = "";
    hide("previewSection");
    hide("resultCard");
});

// ── HELPERS ─────────────────────────
function show(id) {
    document.getElementById(id).style.display = "block";
}

function hide(id) {
    document.getElementById(id).style.display = "none";
}

});
