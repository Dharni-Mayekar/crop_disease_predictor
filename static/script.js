document.addEventListener("DOMContentLoaded", () => {

let selectedFile = null;
let currentLang  = 'en';
let lastData     = null;

// ELEMENTS
const uploadBtn  = document.getElementById('uploadBtn');
const fileInput  = document.getElementById('fileInput');
const previewImg = document.getElementById('previewImg');
const langToggle = document.getElementById('langToggle');
const langLabel  = document.getElementById('langLabel');

// 🌐 LANGUAGE TOGGLE
langToggle.addEventListener('click', () => {
  currentLang = currentLang === 'en' ? 'mr' : 'en';
  langLabel.textContent = currentLang === 'en' ? 'मराठी' : 'English';
  applyLang();
  if (lastData) renderResult(lastData);
});

// APPLY STATIC TEXT
function applyLang() {
  document.querySelectorAll('[data-en][data-mr]').forEach(el => {
    el.innerHTML = el.getAttribute(`data-${currentLang}`);
  });
}

// 📤 OPEN FILE PICKER
uploadBtn.addEventListener("click", () => fileInput.click());

// 📂 FILE SELECT
fileInput.addEventListener("change", (e) => {
  if (e.target.files[0]) handleFile(e.target.files[0]);
});

// 📦 DRAG & DROP
const zone = document.getElementById('uploadZone');

zone.addEventListener('dragover', e => {
  e.preventDefault();
  zone.style.borderColor = '#28a745';
});

zone.addEventListener('dragleave', () => {
  zone.style.borderColor = '';
});

zone.addEventListener('drop', e => {
  e.preventDefault();
  zone.style.borderColor = '';
  const file = e.dataTransfer.files[0];
  if (file) handleFile(file);
});

// 📸 HANDLE FILE
function handleFile(file) {
  selectedFile = file;

  const reader = new FileReader();
  reader.onload = e => {
    previewImg.src = e.target.result;
    show('previewSection');
    hide('resultCard');
  };
  reader.readAsDataURL(file);
}

// 🔍 ANALYZE
document.getElementById('analyzeBtn').addEventListener('click', analyze);

async function analyze() {
  if (!selectedFile) return;

  const formData = new FormData();
  formData.append('image', selectedFile);

  show('loading');
  hide('resultCard');

  try {
    const res  = await fetch('/predict', {
      method: 'POST',
      body: formData
    });

    const data = await res.json();
    lastData = data;

    renderResult(data);
    show('resultCard');

  } catch (err) {
    alert("❌ Backend error");
    console.error(err);
  } finally {
    hide('loading');
  }
}

// 🎯 RENDER RESULT (FULL UI)
function renderResult(data) {
  const isMr = currentLang === 'mr';

  // 🟢 BASIC INFO
  document.getElementById('diseaseName').textContent =
    isMr ? data.disease.display_name_mr : data.disease.display_name;

  document.getElementById('cropTag').textContent =
    isMr ? data.disease.crop_mr : data.disease.crop;

  document.getElementById('description').textContent =
    isMr ? data.disease.description_mr : data.disease.description;

  document.getElementById('treatment').textContent =
    isMr ? data.disease.treatment_mr : data.disease.treatment;

  // 🟢 CONFIDENCE
  const conf = data.confidence;
  document.getElementById('confText').textContent = conf + "%";
  document.getElementById('confFill').style.width = conf + "%";

  // 🟢 TOP 5 PREDICTIONS (🔥 UI RESTORED)
  const list = document.getElementById('top5List');

  list.innerHTML = data.top5.map((item, i) => {
    const pct = (item.confidence * 100).toFixed(1);

    const name = isMr
      ? (item.class_mr || item.class.replace(/_/g, ' '))
      : item.class.replace(/_/g, ' ');

    return `
      <div class="top5-item">
        <span>${name}</span>
        <div class="top5-bar">
          <div class="top5-fill" style="width:${pct}%"></div>
        </div>
        <span>${pct}%</span>
      </div>
    `;
  }).join('');
}

// 🔄 RESET
document.getElementById('resetBtn').addEventListener('click', () => {
  selectedFile = null;
  previewImg.src = '';
  hide('previewSection');
  hide('resultCard');
});

// HELPERS
function show(id) {
  document.getElementById(id).style.display = 'block';
}

function hide(id) {
  document.getElementById(id).style.display = 'none';
}

});
