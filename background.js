// Background service worker for BlockSite Pro

// Initialize storage with default data structure
chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.get(['blockedSites'], (result) => {
    if (!result.blockedSites) {
      chrome.storage.local.set({
        blockedSites: []
      });
    }
  });
});

// Listen for storage changes and update blocking rules
chrome.storage.onChanged.addListener((changes, namespace) => {
  if (namespace === 'local' && changes.blockedSites) {
    updateBlockingRules(changes.blockedSites.newValue || []);
  }
});

// Function to update declarativeNetRequest rules
async function updateBlockingRules(blockedSites) {
  // Remove all existing rules
  const existingRules = await chrome.declarativeNetRequest.getDynamicRules();
  const ruleIds = existingRules.map(rule => rule.id);

  if (ruleIds.length > 0) {
    await chrome.declarativeNetRequest.updateDynamicRules({
      removeRuleIds: ruleIds
    });
  }

  // Add new rules based on blocked sites
  if (blockedSites.length > 0) {
    const newRules = [];
    blockedSites
      .filter(site => site.enabled)
      .forEach((site, index) => {
        // Single rule using requestDomains for better matching
        newRules.push({
          id: index + 1,
          priority: 1,
          action: {
            type: 'redirect',
            redirect: { url: chrome.runtime.getURL('blocked.html') }
          },
          condition: {
            requestDomains: [site.url, `www.${site.url}`],
            resourceTypes: ['main_frame']
          }
        });
      });

    if (newRules.length > 0) {
      await chrome.declarativeNetRequest.updateDynamicRules({
        addRules: newRules
      });
      console.log('BlockSite: Added rules:', newRules);
    }
  }
}

// Initialize rules on startup
chrome.storage.local.get(['blockedSites'], (result) => {
  console.log('BlockSite: Initializing with sites:', result.blockedSites);
  if (result.blockedSites) {
    updateBlockingRules(result.blockedSites);
  }
});

// Message handler for manual rule updates
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'updateRules') {
    chrome.storage.local.get(['blockedSites'], (result) => {
      updateBlockingRules(result.blockedSites || []);
      sendResponse({ success: true });
    });
    return true;
  }
});
