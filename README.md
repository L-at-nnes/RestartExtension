# RestartExtension

[Lire en Français](./README.fr.md)

## Description

RestartExtension is a Chromium extension that allows you to restart your extensions without restarting your entire browser. Particularly useful when extensions become sluggish or unstable after days of continuous operation.

The service worker uses an ultra-robust keepalive system with 9 independent redundant protection layers to ensure continuous operation even after weeks of activity.

## Why this extension?

After 30+ days of browser uptime, extensions can become unresponsive, consume lots of memory, or just stop working properly. Instead of closing your whole Brave (and losing all your tabs), you can now just restart the specific extensions causing problems in seconds.

**Common uses:**
- An extension becomes unresponsive after long uptime
- An extension is using too much RAM
- You want to refresh an extension without losing your open tabs
- An extension crashes and needs a soft reset

## How it works

The extension has two simple modes:

### Manual Restart
Pick which extensions you want to restart and click the button. The extension temporarily disables and re-enables them, which resets their state.

### Auto-Restart
Set a time and frequency, and your extensions restart automatically on schedule. It comes enabled by default (4:00 AM daily).

## Installation

1. Download or clone this repository
2. Open Brave and go to `brave://extensions/` (or `edge://extensions/` for Edge)
3. Turn on **Developer mode** (top right corner)
4. Click **Load unpacked**
5. Select the `chromium-version` folder
6. The extension icon now appears in your toolbar

## How to use

### Manual Mode
1. Click the extension icon
2. You'll see all your extensions
3. Click to select which ones to restart
4. Use "Select All" for quick selection
5. Click "Restart Selected"

### Auto Mode
1. Go to the "Auto-Restart" tab
2. Enable the toggle if needed (enabled by default)
3. Pick your restart time (24-hour format)
4. Choose how often (every X hours)
5. Select which extensions should auto-restart
6. Click "Save" (button turns green to confirm)

### Settings
Click the gear icon:
- **Delay (ms)**: Pause time between disable/enable (default: 300ms)
- **Show Notifications**: Get alerts when restarts happen

## Features

**Ultra-robust keepalive system** - 9 independent protection layers
- 4 periodic alarms with randomized intervals
- 4 heartbeat timers with different periods
- Continuous storage activity
- Alarm self-healing
- Extension event listeners
- Storage change listeners
- Periodic fetch to internal resources
- IndexedDB operations
- Cache API operations

**Works with all Chromium browsers** (Brave, Chrome, Edge, Opera, Vivaldi, etc.)
**No data loss** - Restarting doesn't delete extension settings
**Two modes** - Manual on-demand + automatic scheduling
**Visual feedback** - Green glow confirms saved settings

## Service Worker Monitoring

To verify the extension stays active 24/7:

### Debug Monitor (Real-time)
Open in a tab: `chrome-extension://[YOUR-ID]/debug-monitor.html`

The monitor displays:
- Real-time status (ALIVE/DEAD)
- Last heartbeat activity
- Active alarms list
- Health statistics
- Live activity log

### 24h Stress Test
Open in a tab: `chrome-extension://[YOUR-ID]/stress-test.html`

Launches a 24-hour test to validate the worker truly survives. Checks health every 30 seconds and generates a complete report.

### Installation Check
Open: `chrome-extension://[YOUR-ID]/install-check.html`

Runs 6 automatic checks to confirm everything is working correctly.
6. Click "Save" (the button glows green to confirm)

## Browser Compatibility

**Fully supported:**
- Chrome
- Microsoft Edge
- Brave
- Opera
- Vivaldi
- All Chromium-based browsers

**Not supported:**
- Firefox (Gecko blocks the required API for security reasons)

## Keepalive System Architecture

The service worker uses 9 independent and redundant protection layers:

### Layer 1: Multiple Alarms
4 periodic alarms with different randomized intervals (1min, 30-90s, 15-45s, 6-24s). Each alarm verifies and recreates others if necessary.

### Layer 2: Multiple Heartbeats
4 JavaScript timers with variable periods (8-15s, 15-25s, 25-40s, 5-10s). Uses randomized intervals to avoid pattern detection.

### Layer 3: Continuous Storage Activity
Periodic writes to chrome.storage.local every 3-7 seconds with randomized data.

### Layer 4: Alarm Self-Healing
Checks every 20 seconds that all alarms exist. Automatically recreates missing alarms.

### Layer 5: Extension Event Listeners
Listens to all chrome.management.* events (onEnabled, onDisabled, onInstalled, onUninstalled).

### Layer 6: Storage Change Listeners
Listens to all changes in chrome.storage to keep the worker active.

### Layer 7: Periodic Fetch
Fetch requests to internal extension resources every 30-50 seconds.

### Layer 8: IndexedDB Operations
Periodic database open/close operations every 45-75 seconds.

### Layer 9: Cache API Operations
Periodic cache operations every 60-90 seconds.

All layers work independently and reinforce each other. If one layer fails, the other 8 continue to keep the worker active.
