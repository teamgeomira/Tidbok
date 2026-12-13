// ============================================================
// calibration.js - Kalibreringspåminnelse för TimeBook TG
// ------------------------------------------------------------
// SÄKERHET (v2.0): Den tidigare versionen innehöll en privat
// nyckel för ett Firebase-servicekonto direkt i webbläsarkoden.
// Den är borttagen. En privat nyckel får ALDRIG ligga i en
// publik webbsida – alla besökare kan läsa den.
//
// Nu läses instrumentdatabasen (skolaraport) via REST utan nyckel.
// Funktionen aktiveras om databasens regler tillåter läsning av
// /instruments och /calibrations (se README → Kalibrering), eller
// om CALIBRATION_CONFIG.endpoint pekar på en egen server/Cloud
// Function som gör uppslaget med servicekontot på serversidan.
// Om åtkomst saknas avslutas kontrollen tyst – appen påverkas inte.
// ============================================================

const CALIBRATION_CONFIG = {
  enabled: true,
  databaseURL: "https://skolaraport-default-rtdb.europe-west1.firebasedatabase.app",
  // Valfritt: URL till en serverfunktion som returnerar
  // { instruments: {...}, calibrations: {...} } för inloggad användare.
  endpoint: "",
  startDay: 26 // påminnelsen visas från och med denna dag i månaden
};

const calibrationMessages = {
  sv: {
    title: "Kalibreringspåminnelse",
    missingSingle: (name) => `Det har konstaterats att instrumentet ${name} saknar registrerad kalibrering för innevarande månad.`,
    missingMultiple: (count, names) => `Det har konstaterats att följande instrument saknar registrerad kalibrering för innevarande månad: ${names}.`,
    action: "Vänligen kontrollera dess status och utför nödvändig kalibrering eller registrera saknad information.",
    calibrate: "Kalibrera nu",
    dismiss: "Stäng",
    switchToEs: "Español"
  },
  es: {
    title: "Recordatorio de Calibración",
    missingSingle: (name) => `Se ha detectado que el instrumento ${name} no cuenta con registro de calibración vigente para el presente mes.`,
    missingMultiple: (count, names) => `Se ha detectado que los siguientes instrumentos no cuentan con registro de calibración vigente para el presente mes: ${names}.`,
    action: "Se solicita, por favor, verificar su estado y realizar la calibración correspondiente o registrar la información faltante.",
    calibrate: "Calibrar ahora",
    dismiss: "Cerrar",
    switchToSv: "Svenska"
  }
};

let currentLang = 'sv';

async function fetchFromDatabase(path) {
  const response = await fetch(`${CALIBRATION_CONFIG.databaseURL}${path}.json`, { cache: 'no-store' });
  if (!response.ok) {
    const err = new Error(`HTTP ${response.status}`);
    err.status = response.status;
    throw err;
  }
  return response.json();
}

async function fetchCalibrationData(user) {
  if (CALIBRATION_CONFIG.endpoint) {
    const idToken = await user.getIdToken();
    const response = await fetch(CALIBRATION_CONFIG.endpoint, {
      headers: { Authorization: `Bearer ${idToken}` },
      cache: 'no-store'
    });
    if (!response.ok) throw Object.assign(new Error(`HTTP ${response.status}`), { status: response.status });
    return response.json();
  }
  const [instruments, calibrations] = await Promise.all([
    fetchFromDatabase('/instruments'),
    fetchFromDatabase('/calibrations')
  ]);
  return { instruments, calibrations };
}

function createModal(instrumentList) {
  const existingModal = document.getElementById('calibration-reminder-modal');
  if (existingModal) existingModal.remove();

  const t = calibrationMessages[currentLang];
  const instrumentCount = instrumentList.length;
  const instrumentText = instrumentList.join(', ');
  const missingMessage = instrumentCount === 1 ? t.missingSingle(instrumentText) : t.missingMultiple(instrumentCount, instrumentText);

  const overlay = document.createElement('div');
  overlay.id = 'calibration-reminder-modal';
  overlay.style.cssText = `
    position: fixed; top: 0; left: 0; width: 100%; height: 100%;
    background: rgba(0, 0, 0, 0.5); backdrop-filter: blur(5px);
    display: flex; align-items: center; justify-content: center; z-index: 10000;
    animation: fadeIn 0.3s ease;
  `;

  const modal = document.createElement('div');
  modal.style.cssText = `
    background: white; border-radius: 20px; padding: 32px; max-width: 550px; width: 90%;
    box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25); animation: slideUp 0.3s ease;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  `;

  const icon = document.createElement('div');
  icon.style.cssText = `
    width: 64px; height: 64px; margin: 0 auto 24px;
    background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
    border-radius: 50%; display: flex; align-items: center; justify-content: center;
  `;
  icon.innerHTML = '<i class="fas fa-exclamation-triangle" style="color: white; font-size: 32px;"></i>';

  const title = document.createElement('h2');
  title.style.cssText = `font-size: 22px; font-weight: 700; color: #1f2937; text-align: center; margin-bottom: 20px;`;
  title.textContent = t.title;

  const messageContainer = document.createElement('div');
  messageContainer.style.cssText = `margin-bottom: 20px;`;

  const missingPara = document.createElement('p');
  missingPara.style.cssText = `color: #374151; font-size: 15px; line-height: 1.5; margin-bottom: 12px;`;
  missingPara.textContent = missingMessage;

  const actionPara = document.createElement('p');
  actionPara.style.cssText = `color: #4b5563; font-size: 14px; line-height: 1.5; margin-bottom: 16px;`;
  actionPara.textContent = t.action;

  const instrumentBox = document.createElement('div');
  instrumentBox.style.cssText = `
    background: #fef3c7; border: 1px solid #fde68a; border-radius: 10px;
    padding: 14px; margin-top: 8px; max-height: 130px; overflow-y: auto;
  `;
  const instrumentLabel = document.createElement('div');
  instrumentLabel.style.cssText = `font-size: 12px; font-weight: 600; color: #92400e; margin-bottom: 6px;`;
  instrumentLabel.textContent = currentLang === 'sv' ? 'Berörda instrument:' : 'Instrumentos afectados:';
  const instrumentNamesDiv = document.createElement('div');
  instrumentNamesDiv.style.cssText = `font-size: 14px; color: #78350f; word-break: break-word;`;
  instrumentNamesDiv.textContent = instrumentText;
  instrumentBox.appendChild(instrumentLabel);
  instrumentBox.appendChild(instrumentNamesDiv);

  messageContainer.appendChild(missingPara);
  messageContainer.appendChild(actionPara);
  messageContainer.appendChild(instrumentBox);

  const buttonContainer = document.createElement('div');
  buttonContainer.style.cssText = `display: flex; gap: 12px; justify-content: flex-end; margin-top: 28px;`;

  const langButton = document.createElement('button');
  langButton.style.cssText = `
    background: transparent; border: 1px solid #d1d5db; color: #4b5563;
    padding: 10px 18px; border-radius: 8px; font-size: 14px; font-weight: 500;
    cursor: pointer; transition: all 0.2s; margin-right: auto;
  `;
  langButton.textContent = currentLang === 'sv' ? t.switchToEs : calibrationMessages.es.switchToSv;
  langButton.onmouseover = () => langButton.style.background = '#f3f4f6';
  langButton.onmouseout = () => langButton.style.background = 'transparent';
  langButton.onclick = () => {
    currentLang = currentLang === 'sv' ? 'es' : 'sv';
    createModal(instrumentList);
  };

  const primaryButton = document.createElement('button');
  primaryButton.style.cssText = `
    background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
    border: none; color: white; padding: 10px 24px; border-radius: 8px;
    font-size: 14px; font-weight: 600; cursor: pointer; transition: all 0.2s;
    box-shadow: 0 4px 6px -1px rgba(59, 130, 246, 0.2);
  `;
  primaryButton.textContent = t.calibrate;
  primaryButton.onmouseover = () => { primaryButton.style.transform = 'translateY(-1px)'; primaryButton.style.boxShadow = '0 8px 12px -2px rgba(59, 130, 246, 0.3)'; };
  primaryButton.onmouseout = () => { primaryButton.style.transform = 'translateY(0)'; primaryButton.style.boxShadow = '0 4px 6px -1px rgba(59, 130, 246, 0.2)'; };
  primaryButton.onclick = () => {
    window.open('https://teamgeomira.github.io/Instrumenthanteringuser/', '_blank');
    overlay.remove();
  };

  const dismissButton = document.createElement('button');
  dismissButton.style.cssText = `
    background: transparent; border: 1px solid #d1d5db; color: #6b7280;
    padding: 10px 18px; border-radius: 8px; font-size: 14px; font-weight: 500;
    cursor: pointer; transition: all 0.2s;
  `;
  dismissButton.textContent = t.dismiss;
  dismissButton.onmouseover = () => dismissButton.style.background = '#f3f4f6';
  dismissButton.onmouseout = () => dismissButton.style.background = 'transparent';
  dismissButton.onclick = () => overlay.remove();

  buttonContainer.appendChild(langButton);
  buttonContainer.appendChild(primaryButton);
  buttonContainer.appendChild(dismissButton);

  modal.appendChild(icon);
  modal.appendChild(title);
  modal.appendChild(messageContainer);
  modal.appendChild(buttonContainer);
  overlay.appendChild(modal);

  const style = document.createElement('style');
  style.textContent = `
    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
    @keyframes slideUp { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
  `;
  overlay.appendChild(style);
  document.body.appendChild(overlay);
  overlay.onclick = (e) => { if (e.target === overlay) overlay.remove(); };
}

async function checkCalibrationReminders() {
  if (!CALIBRATION_CONFIG.enabled) return;
  const user = firebase.auth().currentUser;
  if (!user?.email) return;

  const today = new Date();
  if (today.getDate() < CALIBRATION_CONFIG.startDay) return;

  // Visa högst en gång per dag och användare
  const seenKey = `tb_calib_seen_${user.uid}_${today.toISOString().slice(0, 10)}`;
  try { if (sessionStorage.getItem(seenKey)) return; } catch (e) {}

  try {
    const data = await fetchCalibrationData(user);
    const allInstruments = data.instruments || {};
    const calibrations = data.calibrations || {};
    const userInstruments = Object.entries(allInstruments)
      .filter(([id, inst]) => (inst.reference || '').toUpperCase() === user.email.toUpperCase())
      .map(([id, inst]) => ({ id, ...inst }));

    if (!userInstruments.length) return;

    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth() + 1;

    const missing = [];
    for (const inst of userInstruments) {
      const instName = inst.product || inst.name || 'Okänt instrument';
      const up = instName.toUpperCase();
      const isTotalStation = up.includes('TS') ||
                             up.includes('TOTALSTATION') ||
                             up.includes('TOTAL STATION') ||
                             (!up.includes('GPS') && !up.includes('GS') && !up.includes('CONTROLLER') &&
                              !up.includes('CLOUDWORX') && !up.includes('RADIOHANDLE'));
      if (!isTotalStation) continue;

      const hasCalibration = Object.values(calibrations).some(cal =>
        String(cal.instrumentId) === String(inst.id) && cal.year === currentYear && cal.month === currentMonth && cal.passed === true
      );
      if (!hasCalibration) missing.push(instName);
    }

    if (missing.length) {
      try { sessionStorage.setItem(seenKey, '1'); } catch (e) {}
      createModal(missing);
    }
  } catch (error) {
    if (error && (error.status === 401 || error.status === 403)) {
      console.info('ℹ️ Kalibreringspåminnelse: ingen läsbehörighet till instrumentdatabasen (se README → Kalibrering).');
    } else {
      console.warn('Kalibreringspåminnelse kunde inte kontrolleras:', error);
    }
  }
}

firebase.auth().onAuthStateChanged((user) => {
  if (user) setTimeout(checkCalibrationReminders, 2000);
});
