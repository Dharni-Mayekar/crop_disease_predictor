document.addEventListener("DOMContentLoaded", () => {

const API = '';   // ✅ FIXED (IMPORTANT)
let selectedFile = null;
let currentLang  = 'en';
let lastData     = null;

// rest of your code SAME...

// ── Analyze ──────────────────────────────────────────────
async function analyze() {
  if (!selectedFile) return;

  const btn = document.getElementById('analyzeBtn');
  btn.disabled = true;
  show('loading');
  hide('resultCard');

  const formData = new FormData();
  formData.append('image', selectedFile);

  try {
    // ✅ FIXED HERE
    const res  = await fetch(`/predict`, { method: 'POST', body: formData });
    const data = await res.json();

    if (!res.ok || !data.success) {
      alert((currentLang === 'mr' ? 'त्रुटी: ' : 'Error: ') + (data.error || (currentLang === 'mr' ? 'काहीतरी चुकले.' : 'Something went wrong.')));
      return;
    }

    lastData = data;
    renderResult(data);
    show('resultCard');

  } catch (err) {
    alert(currentLang === 'mr'
      ? '❌ बॅकएंडशी कनेक्ट होता येत नाही.'
      : '❌ Cannot reach backend.');
    console.error(err);
  } finally {
    hide('loading');
    btn.disabled = false;
  }
}

// rest SAME...

});
