DEBUG GUIDE - Restart Extensions
==================================

## How to Debug Issues

### 1. Open Developer Console

**For Background Service Worker:**
1. Go to `chrome://extensions/`
2. Enable "Developer mode" (toggle in top right)
3. Find "Restart Extensions"
4. Click "Inspect views" > "service worker"
5. Console tab will show all logs

**For Popup UI:**
1. Right-click the extension icon
2. Select "Inspect popup"
3. Console tab will show popup logs

**For Options Page:**
1. Right-click the extension icon
2. Select "Manage extension"
3. Click "Extension options"
4. Right-click > Inspect > Console tab

### 2. What to Look For

**Check Service Worker is Running:**
```
Console should show:
"Extension installed/updated - Setting up keepalive"
"Keepalive alarm initialized"
```

**When You Click Restart:**
```
Popup Console should show:
"Selected extensions: [array of IDs]"
"Sending restart message with: {...}"

Service Worker Console should show:
"Message received: {...}"
"Running restart with extensions: [...]"
"Restarted: [extension name]" (for each restarted extension)
"Restart complete: X extension(s) restarted"
```

### 3. Common Issues

**Problem: No logs appear**
- Solution: Hard refresh (Ctrl+Shift+R or Cmd+Shift+R)
- Solution: Reload extension in chrome://extensions

**Problem: "Select at least one extension" error**
- Check: Are you actually clicking extension cards?
- Check: Do they have the .selected class?
- Look in Console for: "Selected extensions: []" (empty array)

**Problem: Message says "started" but nothing happens**
- Check Service Worker logs for:
  - "Message received:" - if not present, message isn't reaching background
  - "Running restart with extensions:" - check if array is empty
  - "Restart complete: 0" - means no valid extensions found

**Problem: Extension won't disable**
- Some system extensions can't be disabled
- Check the extension in chrome://extensions - is "Allow this extension..." toggle present?
- Try a different extension

### 4. Reset Everything

If nothing works:
1. Remove extension: chrome://extensions > Restart Extensions > Remove
2. Reload: Go back to chrome://extensions
3. Load unpacked: Dev mode > Load unpacked > select chromium-version folder
4. Test again

### 5. Extension Details to Know

- **Restart Delay**: How long to wait between disable/enable (ms)
- **Notifications**: Whether to show completion message
- **Auto-Restart**: Scheduled automatic restarts (configure in Settings)
- **Selected Extensions**: Only selected extensions will restart

### 6. Testing Steps

1. **Select an extension:**
   - Click on extension card - should turn blue with checkmark
   - Console should show it in "Selected extensions"

2. **Click "Restart Selected":**
   - Status message "Restarting selected extensions..." should appear
   - Check Service Worker console for logs
   - Extension should briefly disappear and reappear

3. **Verify:**
   - If notification enabled, you'll see "Restarted 1 extension"
   - Check Service Worker console for "Restart complete: 1"

### 7. Report Issues

If still not working, provide:
1. Screenshot of Console output (both popup and service worker)
2. Which extension you're trying to restart
3. Error messages if any
4. Whether notifications are enabled or disabled
