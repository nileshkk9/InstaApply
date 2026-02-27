(function initInstahyreAutoApply() {
  if (window.__instahyreAutoApplyLoaded) {
    return;
  }
  window.__instahyreAutoApplyLoaded = true;

  const DEFAULT_STATE = {
    isRunning: false,
    delayMs: 1800,
    maxApplies: 25,
    appliedCount: 0,
    status: "Idle"
  };

  const RETRY_LIMIT = 8;
  let loopActive = false;

  function readState() {
    return new Promise((resolve) => {
      chrome.storage.local.get(DEFAULT_STATE, (stored) => resolve(stored));
    });
  }

  function writeState(nextState) {
    return new Promise((resolve) => {
      chrome.storage.local.set(nextState, () => resolve());
    });
  }

  function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function isElementVisible(element) {
    if (!element) {
      return false;
    }
    const rect = element.getBoundingClientRect();
    const style = window.getComputedStyle(element);
    return (
      rect.width > 0 &&
      rect.height > 0 &&
      style.visibility !== "hidden" &&
      style.display !== "none"
    );
  }

  function isElementEnabled(element) {
    return !element.disabled && element.getAttribute("aria-disabled") !== "true";
  }

  function normalizeText(input) {
    return (input || "").replace(/\s+/g, " ").trim().toLowerCase();
  }

  function isApplyText(text) {
    return /^apply(\s+now)?$/.test(normalizeText(text));
  }

  function getCandidateButtons(root) {
    return Array.from(
      root.querySelectorAll(
        "button, [role='button'], input[type='button'], input[type='submit'], a"
      )
    );
  }

  function findButtonByApplyText(root) {
    const candidates = getCandidateButtons(root);
    return (
      candidates.find((element) => {
        const text = normalizeText(element.innerText || element.textContent || "");
        const valueText = normalizeText(element.value || "");
        const ariaText = normalizeText(element.getAttribute("aria-label") || "");
        const hasApplyLabel =
          isApplyText(text) || isApplyText(valueText) || isApplyText(ariaText);
        return hasApplyLabel && isElementVisible(element) && isElementEnabled(element);
      }) || null
    );
  }

  function findDialogApplyButton() {
    const dialogRoot = document.querySelector(
      "[role='dialog'], .modal, .modal-content, .ant-modal, .ant-modal-content"
    );
    if (!dialogRoot) {
      return null;
    }
    return findButtonByApplyText(dialogRoot);
  }

  function findMainApplyButton() {
    const selectors = [
      "button[data-testid*='apply']",
      "button[class*='apply']",
      "a[class*='apply']",
      "input[type='submit'][value*='Apply']"
    ];

    for (const selector of selectors) {
      const element = document.querySelector(selector);
      if (element && isElementVisible(element) && isElementEnabled(element)) {
        return element;
      }
    }

    return findButtonByApplyText(document);
  }

  function clickElement(element) {
    element.scrollIntoView({ behavior: "smooth", block: "center" });
    element.click();
  }

  async function applyOnce() {
    const dialogApplyButton = findDialogApplyButton();
    if (dialogApplyButton) {
      clickElement(dialogApplyButton);
      return true;
    }

    const mainApplyButton = findMainApplyButton();
    if (!mainApplyButton) {
      return false;
    }

    clickElement(mainApplyButton);
    await sleep(500);

    const followupDialogApply = findDialogApplyButton();
    if (followupDialogApply) {
      clickElement(followupDialogApply);
    }

    return true;
  }

  async function runLoop() {
    if (loopActive) {
      return;
    }
    loopActive = true;

    let misses = 0;

    while (true) {
      const state = await readState();
      if (!state.isRunning) {
        break;
      }

      if (state.appliedCount >= state.maxApplies) {
        await writeState({
          isRunning: false,
          status: `Stopped: max applies (${state.maxApplies}) reached`
        });
        break;
      }

      const didApply = await applyOnce();
      if (didApply) {
        misses = 0;
        await writeState({
          appliedCount: state.appliedCount + 1,
          status: `Applied ${state.appliedCount + 1}/${state.maxApplies}`
        });
      } else {
        misses += 1;
        const hasReachedLimit = misses >= RETRY_LIMIT;
        if (hasReachedLimit) {
          await writeState({
            isRunning: false,
            status: "Stopped: Apply button not found"
          });
          break;
        }

        await writeState({
          status: `Waiting: Apply not found (${misses}/${RETRY_LIMIT})`
        });
      }

      const afterCycle = await readState();
      if (!afterCycle.isRunning) {
        break;
      }
      await sleep(afterCycle.delayMs);
    }

    loopActive = false;
  }

  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== "local") {
      return;
    }
    if (changes.isRunning && changes.isRunning.newValue === true) {
      runLoop();
    }
  });

  readState().then((state) => {
    if (state.isRunning) {
      runLoop();
    }
  });
})();
