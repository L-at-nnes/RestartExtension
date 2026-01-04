# RestartExtension

[Lire en Français](./README.fr.md)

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
2. Open your browser and go to `chrome://extensions/` (or `edge://extensions/` for Edge)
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
**Crash prevention** - Automatically keeps itself alive (prevents 30-day crashes)  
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

**Did the extension crash?**
- That won't happen! This extension includes built-in protection against crashes

## Tips & Tricks

- Auto-restart is **enabled by default** at 4:00 AM
- The **green glow = Save confirmed** (lasts 0.5 seconds)
- Delay is set to 300ms by default (safe for most extensions)
- You can restart extensions with specific keywords by editing the selection

## How it's built

Written in vanilla JavaScript using Chrome's Management API (Manifest V3). No frameworks, no bloat - just simple, efficient code.

---

Made with care for a better Chrome experience
