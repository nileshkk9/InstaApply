# Instahyre Auto Apply (Chrome Extension)

This Chrome extension helps speed up repetitive Instahyre applications by clicking the `Apply` flow with a small delay.

## Features

- Manual **Start / Stop** control from popup.
- Configurable `Delay (ms)` between apply cycles.
- Configurable `Max applies` per run.
- Handles both:
  - JD page `Apply` button
  - Follow-up modal `Apply` button (other roles already selected by default)
- Stops automatically at max count or when no Apply button is found repeatedly.

## Installation (Load Unpacked Extension)

1. Open Google Chrome.
2. Go to `chrome://extensions/`.
3. Turn on **Developer mode** (top-right).
4. Click **Load unpacked**.
5. Select this folder on your system:
   - `/Users/nileshkumarpandey/Documents/personal/instahyre/chrome-extension`
6. Confirm the extension appears in your list.
7. (Optional) Click the puzzle icon in Chrome toolbar and pin the extension.

## How to Use

1. Open Instahyre and open a job description (JD) modal/page.
2. Click the extension icon to open popup.
3. Set:
   - `Delay (ms)` (recommended `1500` to `2500`)
   - `Max applies` (for example `25`)
4. Click **Start**.
5. The extension will:
   - Click `Apply`
   - Click modal `Apply` when prompted
   - Continue to next JD and repeat after delay
6. Click **Stop** anytime to halt immediately.

## If You Update the Code

1. Go to `chrome://extensions/`.
2. Find **Instahyre Auto Apply**.
3. Click **Reload**.
4. Refresh the Instahyre tab.

## Troubleshooting

- **Extension not visible:** ensure Developer mode is enabled and extension is loaded.
- **No clicks happening:** refresh Instahyre tab and click **Start** again.
- **Stops quickly:** increase delay and verify the page still has a visible `Apply` button.
- **Instahyre UI changed:** selectors in `content.js` may need updates.
