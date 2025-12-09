// Restart Extensions - Background Service Worker
// Core logic for disabling/enabling extensions

/**
 * API Call wrapper for Chrome callback-based APIs
 * Converts callback-based Chrome API calls to Promises
 */
function apiCall(fn, ...args) {
  return new Promise((resolve, reject) => {
    try {
      fn(...args, (res) => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError);
        } else {
          resolve(res);
        }
      });
    } catch (e) {
      reject(e);
    }
  });
}

/** Sleep utility for delays */
function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

/**
 * Perform restart on selected extensions
 * - Load preferences from storage
 * - Disable each extension, wait, then re-enable
 * - Show completion notification if enabled
 */
async function performRestart() {
  try {
    // Load preferences
    const { exclusions = [], delayMs = 300, showNotif = true } = 
      await apiCall(chrome.storage.local.get.bind(chrome.storage.local), 
        ['exclusions', 'delayMs', 'showNotif']);
    
    // Get all extensions
    const allExtensions = await apiCall(
      chrome.management.getAll.bind(chrome.management)
    );
    
    const selfId = chrome.runtime.id;
    let restarted = 0;
    
    // Restart each eligible extension
    for (const ext of allExtensions) {
      try {
        // Skip: self, non-extensions, disabled, excluded, or unmodifiable
        if (ext.id === selfId) continue;
        if (ext.type !== 'extension') continue;
        if (!ext.enabled) continue;
        if (exclusions.includes(ext.id)) continue;
        if (ext.mayDisable === false) continue;
        
        // Disable, wait, re-enable
        await apiCall(chrome.management.setEnabled.bind(chrome.management), ext.id, false);
        await sleep(delayMs);
        await apiCall(chrome.management.setEnabled.bind(chrome.management), ext.id, true);
        
        restarted++;
        console.log(`✓ Restarted: ${ext.name || ext.id}`);
      } catch (err) {
        console.error(`✗ Failed to restart: ${ext.name || ext.id}`, err);
      }
    }
    
    // Show notification if enabled
    if (showNotif) {
      chrome.notifications.create({
        type: 'basic',
        iconUrl: 'icon-128.png',
        title: 'Restart Extensions',
        message: `Restarted ${restarted} extension${restarted !== 1 ? 's' : ''}.`
      });
    }
    
    console.log(`Restart complete: ${restarted} extension(s) restarted`);
  } catch (err) {
    console.error('Failed to perform restart:', err);
  }
}

// Listen for restart request from popup
chrome.runtime.onMessage.addListener((msg) => {
  if (msg && msg.action === 'runRestart') {
    performRestart();
  }
});
