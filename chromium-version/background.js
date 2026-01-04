/**
 * RestartExtension - Service Worker (Background Script)
 * 
 * Core responsibilities:
 * - Keep service worker alive with periodic alarms
 * - Handle manual restart requests from popup
 * - Schedule and execute automatic restarts
 * - Manage extension enable/disable through Chrome API
 */

// ============================================================
// CONFIGURATION
// ============================================================

const ALARM_KEEPALIVE = 'keepalive';
const ALARM_AUTO_RESTART = 'autoRestart';
const KEEPALIVE_INTERVAL_MINUTES = 0.33; // ~20 seconds

// ============================================================
// SERVICE WORKER LIFECYCLE
// ============================================================

/**
 * Restore keepalive on extension install/update
 */
chrome.runtime.onInstalled.addListener(() => {
  setupKeepalive();
  setupAutoRestart();
});

/**
 * Restore keepalive on browser startup
 */
chrome.runtime.onStartup.addListener(() => {
  setupKeepalive();
  setupAutoRestart();
});

// ============================================================
// KEEPALIVE SYSTEM
// ============================================================

/**
 * Setup periodic alarm to keep service worker active
 * Prevents "Service Worker Inactive" errors that can cause crashes
 */
function setupKeepalive() {
  chrome.alarms.create(ALARM_KEEPALIVE, {
    periodInMinutes: KEEPALIVE_INTERVAL_MINUTES
  });
}

/**
 * Handle all alarm events (keepalive and auto-restart)
 */
chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === ALARM_KEEPALIVE) {
    // Verify keepalive exists, recreate if missing
    chrome.alarms.get(ALARM_KEEPALIVE, (existingAlarm) => {
      if (!existingAlarm) {
        setupKeepalive();
      }
    });
  } else if (alarm.name === ALARM_AUTO_RESTART) {
    // Execute auto-restart
    handleAutoRestart();
  }
});

// ============================================================
// AUTO-RESTART SCHEDULER
// ============================================================

/**
 * Configure auto-restart scheduling based on user settings
 */
async function setupAutoRestart() {
  const settings = await chrome.storage.local.get([
    'autoRestartEnabled',
    'autoRestartTime',
    'autoRestartInterval',
    'selectedAutoRestart'
  ]);

  // Clear existing auto-restart alarm
  chrome.alarms.clear(ALARM_AUTO_RESTART);

  // Exit if auto-restart is disabled
  if (!settings.autoRestartEnabled) return;

  // Calculate next restart time
  const now = new Date();
  const [hours, minutes] = (settings.autoRestartTime || '04:00').split(':').map(Number);

  let nextRun = new Date();
  nextRun.setHours(hours, minutes, 0, 0);

  // If time has passed today, schedule for tomorrow
  if (nextRun <= now) {
    nextRun.setDate(nextRun.getDate() + 1);
  }

  // Set alarm with recurring interval
  const intervalMinutes = (settings.autoRestartInterval || 24) * 60;

  chrome.alarms.create(ALARM_AUTO_RESTART, {
    when: nextRun.getTime(),
    periodInMinutes: intervalMinutes
  });
}

/**
 * Execute scheduled auto-restart
 */
async function handleAutoRestart() {
  const settings = await chrome.storage.local.get([
    'selectedAutoRestart',
    'delayMs',
    'showNotif'
  ]);

  // Only restart if extensions are selected
  if (settings.selectedAutoRestart && settings.selectedAutoRestart.length > 0) {
    await performRestart(
      settings.selectedAutoRestart,
      settings.delayMs,
      settings.showNotif
    );
  }
}

// ============================================================
// EXTENSION RESTART LOGIC
// ============================================================

/**
 * Restart one or more extensions by disabling and re-enabling them
 * 
 * @param {Array} extensionIds - Array of extension IDs to restart
 * @param {number} delayMs - Delay between disable and enable in milliseconds
 * @param {boolean} showNotif - Whether to show completion notification
 */
async function performRestart(extensionIds = null, delayMs = null, showNotif = null) {
  try {
    // Use provided values or fetch from storage
    let data = {};
    if (!extensionIds || !delayMs) {
      data = await chrome.storage.local.get([
        'selectedForRestart',
        'delayMs',
        'showNotif'
      ]);
    }

    const extIds = extensionIds || data.selectedForRestart || [];
    const delay = delayMs ?? data.delayMs ?? 300;
    const notify = showNotif ?? data.showNotif ?? false;

    // Validate extension list
    if (!Array.isArray(extIds) || extIds.length === 0) {
      return;
    }

    // Get all installed extensions
    const allExtensions = await chrome.management.getAll();
    const selfId = chrome.runtime.id;
    let restartCount = 0;

    // Restart each selected extension
    for (const ext of allExtensions) {
      // Only process extensions in selection list
      if (!extIds.includes(ext.id)) continue;

      // Skip RestartExtension itself
      if (ext.id === selfId) continue;

      // Skip extensions that can't be restarted
      if (!ext.enabled || ext.mayDisable === false) continue;

      try {
        // Disable extension
        await setExtensionEnabled(ext.id, false);

        // Wait specified delay
        await sleep(delay);

        // Re-enable extension
        await setExtensionEnabled(ext.id, true);
        restartCount++;
      } catch (err) {
        console.error(`Failed to restart ${ext.name}:`, err);
      }
    }

    // Show notification if enabled
    if (notify) {
      chrome.notifications.create({
        type: 'basic',
        iconUrl: 'icon-128.png',
        title: 'Extensions Restarted',
        message: `Successfully restarted ${restartCount} extension${restartCount !== 1 ? 's' : ''}`
      });
    }
  } catch (err) {
    console.error('Restart operation failed:', err);
  }
}

// ============================================================
// UTILITY FUNCTIONS
// ============================================================

/**
 * Enable or disable a specific extension
 * Wraps Chrome Management API in Promise for async/await
 * 
 * @param {string} extensionId - ID of extension to modify
 * @param {boolean} enabled - Whether to enable or disable
 * @returns {Promise} Resolves when operation completes
 */
function setExtensionEnabled(extensionId, enabled) {
  return new Promise((resolve, reject) => {
    chrome.management.setEnabled(extensionId, enabled, () => {
      if (chrome.runtime.lastError) {
        reject(chrome.runtime.lastError);
      } else {
        resolve();
      }
    });
  });
}

/**
 * Sleep for specified duration
 * 
 * @param {number} ms - Milliseconds to sleep
 * @returns {Promise} Resolves after delay
 */
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// ============================================================
// MESSAGE HANDLING
// ============================================================

/**
 * Listen for messages from popup and options pages
 */
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg && msg.action === 'runRestart') {
    // Handle manual restart request
    performRestart(msg.extensions, msg.delayMs, msg.showNotif)
      .then(() => sendResponse({ status: 'completed' }))
      .catch(err => sendResponse({ status: 'error', error: err.message }));

    // Keep message channel open for async response
    return true;
  } else if (msg && msg.action === 'updateAutoRestart') {
    // Handle auto-restart configuration update
    setupAutoRestart();
    sendResponse({ status: 'updated' });
  }
});

// ============================================================
// INITIALIZATION
// ============================================================

// Setup keepalive on worker load
setupKeepalive();

// Setup auto-restart scheduler on worker load
setupAutoRestart();
