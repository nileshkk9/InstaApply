# Instahyre Auto Apply (Chrome Extension)

This extension repeatedly clicks Instahyre's Apply flow with a configurable delay and a max apply limit.

## What it does

- Starts only when you click **Start** in the popup.
- Clicks **Apply** on the current Instahyre job description.
- If a role-selection modal appears, it clicks the modal **Apply** as well.
- Waits for the configured delay and continues.
- Stops automatically when `maxApplies` is reached.
- Stops early if no Apply button is found repeatedly.

## Install locally

1. Open `chrome://extensions/`.
2. Enable **Developer mode**.
3. Click **Load unpacked**.
4. Select this folder: `chrome-extension`.

## Usage

1. Open an Instahyre job description page.
2. Open extension popup.
3. Set:
   - `Delay (ms)` (recommended: 1500-2500)
   - `Max applies`
4. Click **Start**.
5. Click **Stop** anytime to halt.

## Notes

- The extension uses text/selectors to find Apply buttons. If Instahyre changes UI labels/DOM, selectors may need updates in `content.js`.
- Keep delays reasonable to reduce missed clicks or race conditions.
