/**
 * Extension Restart Popup
 * Manages manual and automatic extension restart
 */

let allExtensions = [];
let selectedExtensions = new Set();
let backgroundPort = null;

// Establish long-lived connection to keep background worker alive
function connectToBackground() {
  try {
    backgroundPort = chrome.runtime.connect({ name: 'popup-keepalive' });
    
    backgroundPort.onMessage.addListener((msg) => {
      if (msg.type === 'ping') {
        // Respond to ping to keep connection alive
        backgroundPort.postMessage({ type: 'pong', timestamp: Date.now() });
      }
    });
    
    backgroundPort.onDisconnect.addListener(() => {
      // Reconnect if disconnected
      setTimeout(connectToBackground, 1000);
    });
  } catch (e) {
    console.error('Failed to connect to background:', e);
    setTimeout(connectToBackground, 2000);
  }
}

// Initialize
document.addEventListener('DOMContentLoaded', async () => {
  try {
    // Establish keepalive connection first
    connectToBackground();
    
    const extensions = await chrome.management.getAll();
    allExtensions = extensions
      .filter(e => e.type === 'extension' && e.id !== chrome.runtime.id)
      .sort((a, b) => (a.name || '').localeCompare(b.name || ''));

    renderGrids();
    loadSettings();
    setupListeners();
    
    // Show initial buttons
    updateButtonVisibility('manual');
  } catch (error) {
    showStatus('Error loading extensions', 'error');
  }
});

// Render extension grids
function renderGrids() {
  renderGrid('extensionGrid', false);
  renderGrid('autoGrid', true);
}

function renderGrid(gridId, isAuto) {
  const grid = document.getElementById(gridId);
  grid.innerHTML = '';

  chrome.storage.local.get([isAuto ? 'selectedAutoRestart' : 'dummy'], (result) => {
    const selectedIds = isAuto ? (result.selectedAutoRestart || []) : [];

    allExtensions.forEach(ext => {
      const card = document.createElement('div');
      card.className = 'extension-card';
      card.setAttribute('data-id', ext.id);

      if (isAuto ? selectedIds.includes(ext.id) : selectedExtensions.has(ext.id)) {
        card.classList.add('selected');
      }

      const icon = document.createElement('div');
      icon.className = 'ext-icon';
      if (ext.icons && ext.icons.length > 0) {
        const img = document.createElement('img');
        img.src = ext.icons[ext.icons.length - 1].url;
        img.onerror = () => { img.style.display = 'none'; };
        icon.appendChild(img);
      } else {
        icon.textContent = '[EXT]';
        icon.style.fontSize = '24px';
      }

      const name = document.createElement('div');
      name.className = 'ext-name';
      name.textContent = ext.name || ext.id;
      name.title = ext.name || ext.id;

      card.appendChild(icon);
      card.appendChild(name);

      card.addEventListener('click', () => {
        card.classList.toggle('selected');
        if (isAuto) {
          saveAutoSettings();
        } else {
          if (selectedExtensions.has(ext.id)) {
            selectedExtensions.delete(ext.id);
          } else {
            selectedExtensions.add(ext.id);
          }
          updateToggleBtn();
        }
      });

      grid.appendChild(card);
    });
  });
}

// Setup listeners
function setupListeners() {
  // Tabs
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
      btn.classList.add('active');
      const tab = document.getElementById(btn.dataset.tab);
      tab.classList.add('active');
      
      // Show/hide buttons based on tab
      updateButtonVisibility(btn.dataset.tab);
    });
  });

  // Controls
  document.getElementById('restartBtn').addEventListener('click', performRestart);
  document.getElementById('toggleBtn').addEventListener('click', toggleAll);
  document.getElementById('saveBtn').addEventListener('click', saveAutoSettings);
  document.getElementById('settingsBtn').addEventListener('click', () => {
    document.getElementById('modal').classList.add('active');
  });
  document.getElementById('closeBtn').addEventListener('click', () => {
    document.getElementById('modal').classList.remove('active');
  });

  // Auto-restart
  document.getElementById('autoToggle').addEventListener('change', saveAutoSettings);
  document.getElementById('autoTime').addEventListener('change', saveAutoSettings);
  document.getElementById('autoInterval').addEventListener('change', saveAutoSettings);

  // Settings
  document.getElementById('delaySlider').addEventListener('input', (e) => {
    document.getElementById('delayValue').textContent = e.target.value + 'ms';
    saveSettings();
  });
  document.getElementById('notifyToggle').addEventListener('change', saveSettings);

  // Modal close
  document.getElementById('modal').addEventListener('click', (e) => {
    if (e.target.id === 'modal') {
      document.getElementById('modal').classList.remove('active');
    }
  });
}

// Manual restart
async function performRestart() {
  const ids = Array.from(selectedExtensions);
  if (ids.length === 0) {
    showStatus('Select at least one extension', 'error');
    return;
  }

  showStatus('Restarting...');
  document.getElementById('restartBtn').disabled = true;

  try {
    const settings = await chrome.storage.local.get(['delayMs', 'showNotif']);
    await chrome.runtime.sendMessage({
      action: 'runRestart',
      extensions: ids,
      delayMs: settings.delayMs || 300,
      showNotif: settings.showNotif || false
    });
    showStatus('Restart initiated');
  } catch (error) {
    showStatus('Failed to restart', 'error');
  } finally {
    document.getElementById('restartBtn').disabled = false;
  }
}

// Toggle all
function toggleAll() {
  const allSelected = selectedExtensions.size === allExtensions.length;
  if (allSelected) {
    selectedExtensions.clear();
  } else {
    allExtensions.forEach(ext => selectedExtensions.add(ext.id));
  }
  renderGrid('extensionGrid', false);
  updateToggleBtn();
}

function updateToggleBtn() {
  const btn = document.getElementById('toggleBtn');
  btn.textContent = selectedExtensions.size === allExtensions.length ? 'Deselect All' : 'Select All';
}

/**
 * Update button visibility based on active tab
 */
function updateButtonVisibility(tabName) {
  const toggleBtn = document.getElementById('toggleBtn');
  const restartBtn = document.getElementById('restartBtn');
  const saveBtn = document.getElementById('saveBtn');

  if (tabName === 'manual') {
    toggleBtn.style.display = 'block';
    restartBtn.style.display = 'block';
    saveBtn.style.display = 'none';
  } else if (tabName === 'auto') {
    toggleBtn.style.display = 'none';
    restartBtn.style.display = 'none';
    saveBtn.style.display = 'block';
  }
}

// Auto-restart settings
async function saveAutoSettings() {
  const enabled = document.getElementById('autoToggle').checked;
  const time = document.getElementById('autoTime').value;
  const interval = parseInt(document.getElementById('autoInterval').value) || 24;

  const selectedIds = [];
  document.querySelectorAll('#autoGrid .extension-card.selected').forEach(card => {
    selectedIds.push(card.getAttribute('data-id'));
  });

  await chrome.storage.local.set({
    autoRestartEnabled: enabled,
    autoRestartTime: time,
    autoRestartInterval: interval,
    selectedAutoRestart: selectedIds
  });

  updateNextRestart();

  // Visual feedback: highlight save button for 0.5s
  const saveBtn = document.getElementById('saveBtn');
  saveBtn.classList.add('saved');
  setTimeout(() => saveBtn.classList.remove('saved'), 500);

  try {
    await chrome.runtime.sendMessage({ action: 'updateAutoRestart' });
  } catch (err) {
    // Background worker not responding
  }
}

function updateNextRestart() {
  const enabled = document.getElementById('autoToggle').checked;
  if (!enabled) {
    document.getElementById('nextRestart').textContent = 'Auto-restart is disabled';
    return;
  }

  const time = document.getElementById('autoTime').value;
  const interval = parseInt(document.getElementById('autoInterval').value) || 24;
  const [hours, minutes] = time.split(':').map(Number);

  let next = new Date();
  next.setHours(hours, minutes, 0, 0);
  if (next <= new Date()) {
    next.setDate(next.getDate() + 1);
  }

  const timeStr = next.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
  document.getElementById('nextRestart').textContent = `Next restart at ${timeStr} (every ${interval}h)`;
}

// Settings
async function loadSettings() {
  const settings = await chrome.storage.local.get([
    'delayMs',
    'showNotif',
    'autoRestartEnabled',
    'autoRestartTime',
    'autoRestartInterval'
  ]);

  document.getElementById('delaySlider').value = settings.delayMs || 300;
  document.getElementById('delayValue').textContent = (settings.delayMs || 300) + 'ms';
  document.getElementById('notifyToggle').checked = settings.showNotif || false;

  document.getElementById('autoToggle').checked = settings.autoRestartEnabled !== false;
  document.getElementById('autoTime').value = settings.autoRestartTime || '04:00';
  document.getElementById('autoInterval').value = settings.autoRestartInterval || 24;

  updateNextRestart();
}

async function saveSettings() {
  const delayMs = parseInt(document.getElementById('delaySlider').value) || 300;
  const showNotif = document.getElementById('notifyToggle').checked;

  await chrome.storage.local.set({
    delayMs,
    showNotif
  });

  updateNextRestart();
}

// Status message
function showStatus(message, type = 'info') {
  const status = document.getElementById('status');
  status.textContent = message;
  status.className = 'show ' + type;
  setTimeout(() => status.classList.remove('show'), 3000);
}
