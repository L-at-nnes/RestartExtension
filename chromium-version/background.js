/**
 * RestartExtension - Service Worker (Background Script)
 * 
 * NUCLEAR KEEPALIVE MODE - Multiple redundant strategies to prevent worker termination
 * 
 * Core responsibilities:
 * - Keep service worker alive with multiple techniques
 * - Handle manual restart requests from popup
 * - Schedule and execute automatic restarts
 * - Manage extension enable/disable through Chrome API
 */

// ============================================================
// CONFIGURATION
// ============================================================

const ALARM_KEEPALIVE = 'keepalive';
const ALARM_KEEPALIVE_BACKUP = 'keepalive_backup';
const ALARM_KEEPALIVE_TERTIARY = 'keepalive_tertiary';
const ALARM_KEEPALIVE_QUATERNARY = 'keepalive_quaternary';
const ALARM_AUTO_RESTART = 'autoRestart';
// Chrome enforces a minimum of 1 minute for periodic alarms.
const KEEPALIVE_INTERVAL_MINUTES = 1; // minimum allowed
const BACKUP_KEEPALIVE_MINUTES = 0.5; // shorter backup
const TERTIARY_KEEPALIVE_MINUTES = 0.25; // ultra-aggressive
const QUATERNARY_KEEPALIVE_MINUTES = 0.1; // extreme

// Keep track of last activity
let lastActivity = Date.now();
let heartbeatInterval = null;
let connectionPorts = new Set();
let activityIntervals = [];
let storageWriteInterval = null;
let alarmCheckInterval = null;

// ============================================================
// SERVICE WORKER LIFECYCLE
// ============================================================

// Catch unhandled errors to avoid worker termination
self.addEventListener('unhandledrejection', (event) => {
  console.error('Unhandled promise rejection in background:', event.reason);
});

self.addEventListener('error', (event) => {
  console.error('Uncaught error in background:', event.error || event.message);
});

/**
 * Restore keepalive on extension install/update
 */
chrome.runtime.onInstalled.addListener(() => {
  setupNuclearKeepalive();
  setupAutoRestart();
});

/**
 * Restore keepalive on browser startup
 */
chrome.runtime.onStartup.addListener(() => {
  setupNuclearKeepalive();
  setupAutoRestart();
});

// ============================================================
// ULTRA KEEPALIVE SYSTEM - MAXIMUM REDUNDANCY
// ============================================================

/**
 * Setup MAXIMUM redundancy keepalive system
 * Uses 9 independent layers to prevent service worker termination
 */
function setupNuclearKeepalive() {
  // Layer 1: Quad-redundant periodic alarms with randomization
  chrome.alarms.create(ALARM_KEEPALIVE, {
    periodInMinutes: KEEPALIVE_INTERVAL_MINUTES
  });
  
  chrome.alarms.create(ALARM_KEEPALIVE_BACKUP, {
    delayInMinutes: 0.5,
    periodInMinutes: 0.5 + Math.random() * 0.5
  });
  
  chrome.alarms.create(ALARM_KEEPALIVE_TERTIARY, {
    delayInMinutes: 0.25,
    periodInMinutes: 0.25 + Math.random() * 0.5
  });
  
  chrome.alarms.create(ALARM_KEEPALIVE_QUATERNARY, {
    delayInMinutes: 0.1,
    periodInMinutes: 0.1 + Math.random() * 0.3
  });
  
  // Layer 2: Multiple variable heartbeat timers with different periods
  startMultipleHeartbeats();
  
  // Layer 3: Continuous storage activity
  startStorageActivity();
  
  // Layer 4: Alarm self-healing check
  startAlarmSelfHealing();
  
  // Layer 5: Extension state listeners
  setupExtensionListeners();
  
  // Layer 6: Storage change listeners
  setupStorageListeners();
  
  // Layer 7: Periodic fetch to internal resources
  startInternalFetch();
  
  // Layer 8: IndexedDB operations
  startDatabaseActivity();
  
  // Layer 9: Cache API operations
  startCacheActivity();
}

/**
 * Multiple heartbeat timers with different random intervals
 */
function startMultipleHeartbeats() {
  // Clear existing intervals
  activityIntervals.forEach(id => clearInterval(id));
  activityIntervals = [];
  
  // Heartbeat 1: 8-15 seconds
  const interval1 = setInterval(() => {
    lastActivity = Date.now();
    performLightActivity();
  }, 8000 + Math.random() * 7000);
  activityIntervals.push(interval1);
  
  // Heartbeat 2: 15-25 seconds
  const interval2 = setInterval(() => {
    lastActivity = Date.now();
    performLightActivity();
  }, 15000 + Math.random() * 10000);
  activityIntervals.push(interval2);
  
  // Heartbeat 3: 25-40 seconds
  const interval3 = setInterval(() => {
    lastActivity = Date.now();
    performLightActivity();
  }, 25000 + Math.random() * 15000);
  activityIntervals.push(interval3);
  
  // Heartbeat 4: 5-10 seconds (very aggressive)
  const interval4 = setInterval(() => {
    lastActivity = Date.now();
    chrome.storage.local.set({ microbeat: Date.now() });
  }, 5000 + Math.random() * 5000);
  activityIntervals.push(interval4);
}

/**
 * Continuous storage write activity
 */
function startStorageActivity() {
  if (storageWriteInterval) {
    clearInterval(storageWriteInterval);
  }
  
  storageWriteInterval = setInterval(() => {
    const timestamp = Date.now();
    chrome.storage.local.set({
      lastHeartbeat: timestamp,
      heartbeatCount: Math.floor(timestamp / 1000) % 100000,
      randomData: Math.random()
    });
  }, 3000 + Math.random() * 4000); // 3-7 seconds
}

/**
 * Alarm self-healing - continuously check and recreate missing alarms
 */
function startAlarmSelfHealing() {
  if (alarmCheckInterval) {
    clearInterval(alarmCheckInterval);
  }
  
  alarmCheckInterval = setInterval(() => {
    chrome.alarms.getAll((alarms) => {
      const hasKeepalive = alarms.some(a => a.name === ALARM_KEEPALIVE);
      const hasBackup = alarms.some(a => a.name === ALARM_KEEPALIVE_BACKUP);
      const hasTertiary = alarms.some(a => a.name === ALARM_KEEPALIVE_TERTIARY);
      const hasQuaternary = alarms.some(a => a.name === ALARM_KEEPALIVE_QUATERNARY);
      
      // Recreate any missing alarms
      if (!hasKeepalive) {
        chrome.alarms.create(ALARM_KEEPALIVE, { periodInMinutes: KEEPALIVE_INTERVAL_MINUTES });
      }
      if (!hasBackup) {
        chrome.alarms.create(ALARM_KEEPALIVE_BACKUP, { periodInMinutes: 0.5 + Math.random() * 0.5 });
      }
      if (!hasTertiary) {
        chrome.alarms.create(ALARM_KEEPALIVE_TERTIARY, { periodInMinutes: 0.25 + Math.random() * 0.5 });
      }
      if (!hasQuaternary) {
        chrome.alarms.create(ALARM_KEEPALIVE_QUATERNARY, { periodInMinutes: 0.1 + Math.random() * 0.3 });
      }
    });
  }, 20000); // Check every 20 seconds
}

/**
 * Listen for storage changes to keep worker active
 */
function setupStorageListeners() {
  chrome.storage.onChanged.addListener((changes, namespace) => {
    lastActivity = Date.now();
  });
}

/**
 * Periodic fetch to internal extension resources
 */
function startInternalFetch() {
  setInterval(() => {
    // Fetch manifest to prove we're alive
    fetch(chrome.runtime.getURL('manifest.json'))
      .then(() => {
        lastActivity = Date.now();
      })
      .catch(() => {
        // Ignore errors, we just want the activity
      });
  }, 30000 + Math.random() * 20000); // 30-50 seconds
}

/**
 * Periodic IndexedDB operations
 */
function startDatabaseActivity() {
  setInterval(() => {
    try {
      const request = indexedDB.open('KeepaliveDB', 1);
      request.onsuccess = (event) => {
        lastActivity = Date.now();
        const db = event.target.result;
        db.close();
      };
      request.onerror = () => {
        // Ignore errors
      };
    } catch (e) {
      // Ignore errors
    }
  }, 45000 + Math.random() * 30000); // 45-75 seconds
}

/**
 * Periodic Cache API operations
 */
function startCacheActivity() {
  setInterval(async () => {
    try {
      const cache = await caches.open('keepalive-cache');
      await cache.put(
        new Request('/keepalive'),
        new Response(JSON.stringify({ timestamp: Date.now() }))
      );
      lastActivity = Date.now();
    } catch (e) {
      // Ignore errors
    }
  }, 60000 + Math.random() * 30000); // 60-90 seconds
}

/**
 * Perform light activity to prove worker is alive
 */
function performLightActivity() {
  // Check alarms
  chrome.alarms.getAll((alarms) => {
    const keepaliveCount = alarms.filter(a => a.name.includes('keepalive')).length;
    if (keepaliveCount < 4) {
      setupNuclearKeepalive();
    }
  });
}

/**
 * Setup listeners for extension state changes to keep worker active
 */
function setupExtensionListeners() {
  // Listen for extension state changes
  if (chrome.management && chrome.management.onEnabled) {
    chrome.management.onEnabled.addListener((info) => {
      lastActivity = Date.now();
    });
  }
  
  if (chrome.management && chrome.management.onDisabled) {
    chrome.management.onDisabled.addListener((info) => {
      lastActivity = Date.now();
    });
  }
  
  if (chrome.management && chrome.management.onInstalled) {
    chrome.management.onInstalled.addListener((info) => {
      lastActivity = Date.now();
    });
  }
  
  if (chrome.management && chrome.management.onUninstalled) {
    chrome.management.onUninstalled.addListener((id) => {
      lastActivity = Date.now();
    });
  }
}

/**
 * Handle long-lived connections from popup/options
 * This keeps the service worker alive as long as the UI is open
 */
chrome.runtime.onConnect.addListener((port) => {
  connectionPorts.add(port);
  lastActivity = Date.now();
  
  port.onDisconnect.addListener(() => {
    connectionPorts.delete(port);
  });
  
  // Send periodic pings through the connection
  const pingInterval = setInterval(() => {
    try {
      port.postMessage({ type: 'ping', timestamp: Date.now() });
      lastActivity = Date.now();
    } catch (e) {
      clearInterval(pingInterval);
    }
  }, 5000);
  
  port.onMessage.addListener((msg) => {
    lastActivity = Date.now();
    if (msg.type === 'pong') {
      // Connection is alive
    }
  });
});

/**
 * Listen for storage changes to keep worker active
 */
function setupStorageListeners() {
  chrome.storage.onChanged.addListener((changes, namespace) => {
    lastActivity = Date.now();
  });
}

/**
 * Handle all alarm events (keepalive and auto-restart)
 */
chrome.alarms.onAlarm.addListener((alarm) => {
  lastActivity = Date.now();
  
  if (alarm.name === ALARM_KEEPALIVE || 
      alarm.name === ALARM_KEEPALIVE_BACKUP || 
      alarm.name === ALARM_KEEPALIVE_TERTIARY ||
      alarm.name === ALARM_KEEPALIVE_QUATERNARY) {
    // Verify all keepalive alarms exist, recreate if missing
    chrome.alarms.getAll((alarms) => {
      const hasKeepalive = alarms.some(a => a.name === ALARM_KEEPALIVE);
      const hasBackup = alarms.some(a => a.name === ALARM_KEEPALIVE_BACKUP);
      const hasTertiary = alarms.some(a => a.name === ALARM_KEEPALIVE_TERTIARY);
      const hasQuaternary = alarms.some(a => a.name === ALARM_KEEPALIVE_QUATERNARY);
      
      if (!hasKeepalive) {
        chrome.alarms.create(ALARM_KEEPALIVE, { periodInMinutes: KEEPALIVE_INTERVAL_MINUTES });
      }
      if (!hasBackup) {
        chrome.alarms.create(ALARM_KEEPALIVE_BACKUP, { periodInMinutes: 0.5 + Math.random() * 0.5 });
      }
      if (!hasTertiary) {
        chrome.alarms.create(ALARM_KEEPALIVE_TERTIARY, { periodInMinutes: 0.25 + Math.random() * 0.5 });
      }
      if (!hasQuaternary) {
        chrome.alarms.create(ALARM_KEEPALIVE_QUATERNARY, { periodInMinutes: 0.1 + Math.random() * 0.3 });
      }
    });
    
    // Random activity to prove worker is alive
    chrome.storage.local.set({ 
      lastAlarmPing: Date.now(),
      alarmName: alarm.name,
      alarmCount: ((Date.now() / 1000) | 0) % 10000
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
  await clearAlarm(ALARM_AUTO_RESTART);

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
    const allExtensions = await getAllExtensions();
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
 * Retrieve all installed extensions via callback API
 * Ensures compatibility with environments where Promise API isn't available
 * @returns {Promise<Array>} list of extensions
 */
function getAllExtensions() {
  return new Promise((resolve, reject) => {
    try {
      chrome.management.getAll((list) => {
        if (chrome.runtime.lastError) {
          reject(chrome.runtime.lastError);
        } else {
          resolve(list || []);
        }
      });
    } catch (e) {
      reject(e);
    }
  });
}

/**
 * Clear an alarm (safe awaitable wrapper)
 * @param {string} name
 */
function clearAlarm(name) {
  return new Promise((resolve) => {
    try {
      chrome.alarms.clear(name, () => resolve());
    } catch (_) {
      resolve();
    }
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
  lastActivity = Date.now();
  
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
  } else if (msg && msg.action === 'test') {
    // Handle test message from debug monitor
    sendResponse({ 
      status: 'alive',
      timestamp: Date.now(),
      lastActivity: lastActivity,
      uptime: Date.now() - lastActivity,
      message: 'Worker is alive and kicking!'
    });
  }
});

// ============================================================
// INITIALIZATION - ULTRA KEEPALIVE ACTIVATED
// ============================================================

// Setup ultra keepalive on worker load
setupNuclearKeepalive();

// Setup auto-restart scheduler on worker load
setupAutoRestart();

// Log worker startup
console.log('[RestartExtension] Service Worker started with ultra-aggressive keepalive');
console.log('[RestartExtension] 9 independent protection layers activated');
