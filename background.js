chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "open_vault") {
        chrome.tabs.create({ url: chrome.runtime.getURL("vault/vault.html") });
    }
});