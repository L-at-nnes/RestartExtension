/**
 * Options Controller - Settings and configuration handler
 */

let allExtensions = [];
let selectedExtensions = new Set();
let backgroundPort = null;

// Establish long-lived connection to keep background worker alive
function connectToBackground() {
  try {
    backgroundPort = chrome.runtime.connect({ name: 'options-keepalive' });
    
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

// Initialize options page when DOM is ready
document.addEventListener('DOMContentLoaded', async () => {
  try {
    // Establish keepalive connection first
    connectToBackground();
    
    await loadSettings();
    await loadExtensions();
    setupEventListeners();
    updateNextRestartTime();
  } catch (error) {
    console.error('Failed to initialize options:', error);
  }
});

/**
 * Load all settings from storage
 */
async function loadSettings() {
  const delayInput = document.getElementById('delay');
  const autoRestartToggle = document.getElementById('autoRestartToggle');
  const autoRestartTime = document.getElementById('autoRestartTime');
  const autoRestartInterval = document.getElementById('autoRestartInterval');
  const autoRestartSettings = document.getElementById('autoRestartSettings');
  const notifToggle = document.getElementById('notifToggle');
  
  const data = await chrome.storage.local.get([
    'delayMs',
    'showNotif',
    'autoRestartEnabled',
    'autoRestartTime',
    'autoRestartInterval',
    'selectedAutoRestart'
  ]);
  
  delayInput.value = data.delayMs ?? 300;
  autoRestartTime.value = data.autoRestartTime ?? '04:00';
  autoRestartInterval.value = data.autoRestartInterval ?? 24;
  
  const enabled = data.autoRestartEnabled ?? false;
  if (enabled) {
    autoRestartToggle.classList.add('active');
    autoRestartSettings.style.display = 'block';
  }
  
  const notifEnabled = data.showNotif ?? false;
  if (notifEnabled) {
    notifToggle.classList.add('active');
  }
  
  selectedExtensions = new Set(data.selectedAutoRestart ?? []);
}

/**
 * Load all extensions and render selection grid
 */
async function loadExtensions() {
  const extensions = await chrome.management.getAll();
  allExtensions = extensions
    .filter(e => e.type === 'extension' && e.id !== chrome.runtime.id)
    .sort((a, b) => (a.name || '').localeCompare(b.name || ''));
  
  renderExtensionsGrid();
}

/**
 * Render extensions grid for selection
 */
function renderExtensionsGrid() {
  const grid = document.getElementById('extensionsGrid');
  grid.innerHTML = '';
  
  allExtensions.forEach(ext => {
    const card = document.createElement('div');
    card.className = 'ext-card';
    if (selectedExtensions.has(ext.id)) {
      card.classList.add('selected');
    }
    
    // Create icon
    const iconDiv = document.createElement('div');
    iconDiv.className = 'ext-icon';
    if (ext.icons && ext.icons.length > 0) {
      const img = document.createElement('img');
      img.src = ext.icons[ext.icons.length - 1].url;
      img.onerror = () => { iconDiv.textContent = 'EXT'; };
      iconDiv.appendChild(img);
    } else {
      iconDiv.textContent = 'EXT';
    }
    
    // Create name
    const nameDiv = document.createElement('div');
    nameDiv.className = 'ext-name';
    nameDiv.textContent = ext.name || ext.id;
    nameDiv.title = ext.name || ext.id;
    
    card.appendChild(iconDiv);
    card.appendChild(nameDiv);
    
    // Click handler
    card.addEventListener('click', () => {
      if (selectedExtensions.has(ext.id)) {
        selectedExtensions.delete(ext.id);
        card.classList.remove('selected');
      } else {
        selectedExtensions.add(ext.id);
        card.classList.add('selected');
      }
      updateNextRestartTime();
    });
    
    grid.appendChild(card);
  });
}

/**
 * Setup all event listeners
 */
function setupEventListeners() {
  // Auto-restart toggle
  document.getElementById('autoRestartToggle').addEventListener('click', function() {
    this.classList.toggle('active');
    const enabled = this.classList.contains('active');
    document.getElementById('autoRestartSettings').style.display = enabled ? 'block' : 'none';
    updateNextRestartTime();
  });
  
  // Select/Deselect all
  document.getElementById('selectAllExt').addEventListener('click', () => {
    selectedExtensions = new Set(allExtensions.map(e => e.id));
    renderExtensionsGrid();
    updateNextRestartTime();
  });
  
  document.getElementById('deselectAllExt').addEventListener('click', () => {
    selectedExtensions.clear();
    renderExtensionsGrid();
    updateNextRestartTime();
  });
  
  // Time and interval changes
  document.getElementById('autoRestartTime').addEventListener('change', updateNextRestartTime);
  document.getElementById('autoRestartInterval').addEventListener('change', updateNextRestartTime);
  
  // Save button
  document.getElementById('save').addEventListener('click', saveSettings);
}

/**
 * Save all settings to storage
 */
async function saveSettings() {
  const delayValue = parseInt(document.getElementById('delay').value, 10) || 300;
  const showNotif = document.getElementById('notifToggle').classList.contains('active');
  const autoRestartEnabled = document.getElementById('autoRestartToggle').classList.contains('active');
  const autoRestartTime = document.getElementById('autoRestartTime').value;
  const autoRestartInterval = parseInt(document.getElementById('autoRestartInterval').value, 10) || 24;
  
  await chrome.storage.local.set({
    delayMs: delayValue,
    showNotif: showNotif,
    autoRestartEnabled,
    autoRestartTime,
    autoRestartInterval,
    selectedAutoRestart: Array.from(selectedExtensions)
  });
  
  // Notify background to update alarms
  chrome.runtime.sendMessage({ action: 'updateAutoRestart' });
  
  // Show success message
  const message = document.getElementById('message');
  message.classList.add('show');
  setTimeout(() => message.classList.remove('show'), 3000);
  
  updateNextRestartTime();
}

/**
 * Update and display next restart time
 */
function updateNextRestartTime() {
  const enabled = document.getElementById('autoRestartToggle').classList.contains('active');
  const nextRestartSpan = document.getElementById('nextRestart');
  
  if (!enabled) {
    nextRestartSpan.textContent = 'Auto-restart is disabled';
    nextRestartSpan.style.color = '#94a3b8';
    return;
  }
  
  if (selectedExtensions.size === 0) {
    nextRestartSpan.textContent = 'No extensions selected';
    nextRestartSpan.style.color = '#fbbf24';
    return;
  }
  
  const time = document.getElementById('autoRestartTime').value;
  const intervalHours = parseInt(document.getElementById('autoRestartInterval').value, 10) || 24;
  
  const [hours, minutes] = time.split(':').map(Number);
  const now = new Date();
  let scheduledTime = new Date();
  scheduledTime.setHours(hours, minutes, 0, 0);
  
  if (scheduledTime <= now) {
    scheduledTime = new Date(scheduledTime.getTime() + intervalHours * 60 * 60 * 1000);
  }
  
  const options = { 
    weekday: 'short', 
    month: 'short', 
    day: 'numeric', 
    hour: '2-digit', 
    minute: '2-digit' 
  };
  
  nextRestartSpan.textContent = `${scheduledTime.toLocaleString('en-US', options)} (${selectedExtensions.size} extension${selectedExtensions.size !== 1 ? 's' : ''})`;
  nextRestartSpan.style.color = '#86efac';
}
