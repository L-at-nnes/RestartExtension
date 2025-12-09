# Restart Extensions

[ Lire en Français](./README.fr.md)

Chrome/Edge extension that automatically restarts your extensions with a single click. Perfect if you leave your browser open for days and your extensions become unstable.

## Compatibility

**Works on:**
- Chrome
- Microsoft Edge
- Brave
- Opera
- Vivaldi
- *All Chromium-based browsers*

**Does NOT work on Gecko :**

Gecko intentionally blocks the management.setEnabled() API for security reasons. Mozilla only allows themes or extensions deployed via enterprise policy to use this API. There is no technical workaround possible.

For a Gecko-based browser, you must manually restart extensions via about:addons.

## Installation

1. Open brave://extensions/ (or edge://extensions/ for Edge)
2. Enable **Developer mode** (top right corner)
3. Click **Load unpacked**
4. Select the chromium-version folder
5. Accept the management permission if prompted

## Usage

1. Click the extension icon in the toolbar
2. The popup displays your extensions
3. Uncheck extensions you want to exclude (they stay in the exclusion list)
4. Click **Restart Selected**
5. The extension disables then re-enables each targeted extension (restart)
6. A notification confirms the restarted extensions

## Settings

The extension includes settings accessible from the gear icon:
- **Delay between disable/enable**: wait time in milliseconds (default 300ms)
- **Show notification**: toggle completion notification (disabled by default)

Exclusions are managed directly from the popup (uncheck extensions to exclude them).

## Limits and Notes

- The extension requires the management permission (needed to manage other extensions)
- System extensions or enterprise-managed extensions with mayDisable=false will not be restarted
- Disable/enable may cause temporary state loss for some extensions
- The extension only restarts extension code, not tabs or the browser itself
- If your organization manages your browser, some extensions may be locked

## Security

This extension requires extended permissions (management). **Only install extensions you trust**. The source code is open and visible in the chromium-version folder.

## Development

Built with vanilla JavaScript and Chrome APIs (MV3).
