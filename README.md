# RestartExtension

## What is this?

RestartExtension is a Chromium extension that lets you quickly restart your extensions without restarting your entire browser. It's perfect for when extensions get sluggish after running for days or weeks.

## Why would I need this?

After 30+ days of browser uptime, extensions can become unresponsive, consume lots of memory, or just stop working properly. Instead of closing your whole browser (and losing all your tabs), you can now just restart the specific extensions causing problems in seconds.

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
6. Done! The extension icon now appears in your toolbar

## How to use

### Manual Mode
1. Click the extension icon
2. You'll see all your extensions
3. Click to select which ones to restart
4. Use "Select All" for quick selection
5. Click "Restart Selected"

### Auto Mode
1. Go to the "Auto-Restart" tab
2. It's already enabled by default
3. Pick your restart time (24-hour format)
4. Choose how often (every X hours)
5. Select which extensions should auto-restart
6. Click "Save" (the button glows green to confirm)

### Settings
Click the gear icon:
- **Delay (ms)**: Pause time between disable/enable (default: 300ms)
- **Show Notifications**: Get alerts when restarts happen

## Features

**Works with all Chromium browsers** (Chrome, Edge, Brave, Opera, Vivaldi, etc.)  
**No data loss** - Restarting doesn't delete extension settings  
**Crash prevention** - Automatically keeps itself alive (resilient service worker)  
**Two modes** - Manual on-demand + automatic scheduling  
**Visual feedback** - Green glow confirms saved settings  

## Browser Compatibility

**Fully supported:**
- Chrome
- Microsoft Edge
- Brave
- Opera
- Vivaldi
- All Chromium-based browsers

**Not supported:**
- Firefox (Gecko blocks the required API for security reasons - no workaround exists)

## Troubleshooting

**Extensions won't restart?**
- Make sure you've selected at least one extension
- Ensure you have permission to manage extensions

**Auto-restart isn't working?**
- Toggle needs to be ON
- Don't forget to click Save (look for the green glow)
- Verify the time is set correctly

**Service worker inactive or crashing?**
- Chromium requires periodic alarms to be at least 1 minute. This extension uses a compliant keepalive alarm and guards unhandled errors to keep the worker stable.

## Tips & Tricks

- Auto-restart is **enabled by default** at 4:00 AM
- The **green glow = Save confirmed** (lasts 0.5 seconds)
- Delay is set to 300ms by default (safe for most extensions)
- Use "Select All" or pick individual extensions per need.

## How it's built

Written in vanilla JavaScript using Chrome's Management API (Manifest V3). No frameworks, no bloat — focused, efficient code. Includes robust wrappers for callback-based APIs and defensive error handling in the service worker.

## Development

- Load the unpacked extension from the `chromium-version` folder.
- Open the background service worker console via the Extensions page to observe logs.
- The keepalive alarm runs every minute to keep the worker responsive.

## Verify

1. Open `chrome://extensions` and enable Developer Mode.
2. Load unpacked from `chromium-version`.
3. Click the toolbar icon, select extensions, click "Restart Selected".
4. For auto-restart, enable it, set time and interval, and click "Save".