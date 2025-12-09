// Restart Extensions - Popup UI Controller
// Handles extension grid, selection, and settings

let allExtensions = [];
let selectedExtensions = new Set();

/** Initialize popup - load extensions and restore saved preferences */
async function initializePopup() {
  try {
    const extensions = await chrome.management.getAll();
    const { exclusions = [] } = await chrome.storage.local.get(['exclusions']);
    
    // Filter and sort extensions
    allExtensions = extensions
      .filter(e => e.type === 'extension' && e.id !== chrome.runtime.id)
      .sort((a, b) => (a.name || '').localeCompare(b.name || ''));
    
    // Pre-select enabled extensions that aren't in exclusions
    selectedExtensions.clear();
    allExtensions.forEach(ext => {
      if (ext.enabled && !exclusions.includes(ext.id)) {
        selectedExtensions.add(ext.id);
      }
    });
    
    renderExtensionGrid();
    updateToggleButton();
    loadSettings();
  } catch (error) {
    console.error('Failed to load extensions:', error);
    showStatus('Error loading extensions', 'error');
  }
}

/** Render the extension grid with clickable cards */
function renderExtensionGrid() {
  const grid = document.getElementById('extensionGrid');
  grid.innerHTML = '';
  
  allExtensions.forEach(ext => {
    const card = document.createElement('div');
    card.className = 'extension-card';
    if (selectedExtensions.has(ext.id)) {
      card.classList.add('selected');
    }
    
    // Create icon container
    const iconDiv = document.createElement('div');
    iconDiv.style.width = '48px';
    iconDiv.style.height = '48px';
    iconDiv.style.display = 'flex';
    iconDiv.style.alignItems = 'center';
    iconDiv.style.justifyContent = 'center';
    iconDiv.style.marginBottom = '8px';
    iconDiv.style.borderRadius = '4px';
    iconDiv.style.overflow = 'hidden';
    iconDiv.style.backgroundColor = '#1f2937';
    
    // Load extension icon if available
    if (ext.icons && ext.icons.length > 0) {
      const img = document.createElement('img');
      img.src = ext.icons[ext.icons.length - 1].url;
      img.style.width = '100%';
      img.style.height = '100%';
      img.onerror = () => { img.style.display = 'none'; };
      iconDiv.appendChild(img);
    } else {
      iconDiv.textContent = '📦';
    }
    
    // Create name label
    const nameDiv = document.createElement('div');
    nameDiv.className = 'extension-name';
    nameDiv.textContent = ext.name || ext.id;
    nameDiv.title = ext.name || ext.id;
    
    card.appendChild(iconDiv);
    card.appendChild(nameDiv);
    
    // Toggle selection on click
    card.addEventListener('click', () => {
      if (selectedExtensions.has(ext.id)) {
        selectedExtensions.delete(ext.id);
        card.classList.remove('selected');
      } else {
        selectedExtensions.add(ext.id);
        card.classList.add('selected');
      }
      updateToggleButton();
    });
    
    grid.appendChild(card);
  });
}

/** Update "Select All / Deselect All" button text */
function updateToggleButton() {
  const btn = document.getElementById('toggleAllBtn');
  const allSelected = selectedExtensions.size === allExtensions.length && allExtensions.length > 0;
  btn.textContent = allSelected ? 'Deselect All' : 'Select All';
}

/** Toggle all extensions selected/deselected */
function toggleAllExtensions() {
  const allSelected = selectedExtensions.size === allExtensions.length && allExtensions.length > 0;
  
  selectedExtensions.clear();
  if (!allSelected) {
    allExtensions.forEach(ext => selectedExtensions.add(ext.id));
  }
  
  renderExtensionGrid();
  updateToggleButton();
}

/** Display temporary status message */
function showStatus(message, type = 'info') {
  const status = document.getElementById('status');
  status.textContent = message;
  status.className = 'show';
  
  setTimeout(() => {
    status.classList.remove('show');
  }, 3000);
}

/** Request background worker to restart selected extensions */
async function restartExtensions() {
  if (selectedExtensions.size === 0) {
    showStatus('No extensions selected');
    return;
  }
  
  // Save exclusions (all unselected extensions)
  const exclusions = allExtensions
    .map(e => e.id)
    .filter(id => !selectedExtensions.has(id));
  
  await chrome.storage.local.set({ exclusions });
  
  // Request restart
  showStatus('Restarting selected extensions...');
  chrome.runtime.sendMessage({ action: 'runRestart' });
  
  // Close popup after brief delay
  setTimeout(() => window.close(), 500);
}

/** Open settings modal and load current values */
function openSettings() {
  const modal = document.getElementById('settingsModal');
  modal.classList.add('active');
  loadSettings();
}

/** Close settings modal */
function closeSettings() {
  const modal = document.getElementById('settingsModal');
  modal.classList.remove('active');
}

/** Load and display current settings */
async function loadSettings() {
  const data = await chrome.storage.local.get(['delayMs', 'showNotif']);
  const delay = data.delayMs || 300;
  const showNotif = data.showNotif !== false; // Default true
  
  document.getElementById('delaySlider').value = delay;
  document.getElementById('delayValue').textContent = delay;
  
  const notifToggle = document.getElementById('notifToggle');
  if (showNotif) {
    notifToggle.classList.add('enabled');
  } else {
    notifToggle.classList.remove('enabled');
  }
}

// Event Listeners
document.getElementById('settingsBtn').addEventListener('click', openSettings);
document.getElementById('closeSettings').addEventListener('click', closeSettings);
document.getElementById('closeSettingsBtn').addEventListener('click', closeSettings);
document.getElementById('toggleAllBtn').addEventListener('click', toggleAllExtensions);
document.getElementById('restartBtn').addEventListener('click', restartExtensions);

// Delay slider: update display and save to storage
document.getElementById('delaySlider').addEventListener('input', (e) => {
  const value = e.target.value;
  document.getElementById('delayValue').textContent = value;
  chrome.storage.local.set({ delayMs: parseInt(value, 10) });
});

// Notification toggle: save preference
document.getElementById('notifToggle').addEventListener('click', async () => {
  const toggle = document.getElementById('notifToggle');
  const isEnabled = toggle.classList.contains('enabled');
  
  if (isEnabled) {
    toggle.classList.remove('enabled');
    await chrome.storage.local.set({ showNotif: false });
  } else {
    toggle.classList.add('enabled');
    await chrome.storage.local.set({ showNotif: true });
  }
});

// Close modal when clicking outside
document.getElementById('settingsModal').addEventListener('click', (e) => {
  if (e.target.id === 'settingsModal') {
    closeSettings();
  }
});

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', initializePopup);
