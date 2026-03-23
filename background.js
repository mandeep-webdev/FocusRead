const AD_RULE_IDS = [1, 2, 3, 4, 5]; // same as in rules.json

function enableAdBlocking() {
  chrome.declarativeNetRequest.updateDynamicRules({
    removeRuleIds: AD_RULE_IDS,
    addRules: [
      {
        id: 1,
        priority: 1,
        action: { type: "block" },
        condition: {
          urlFilter: "googlesyndication",
          resourceTypes: ["script", "sub_frame", "image"],
        },
      },
      {
        id: 2,
        priority: 1,
        action: { type: "block" },
        condition: {
          urlFilter: "doubleclick",
          resourceTypes: ["script", "sub_frame", "image"],
        },
      },
      {
        id: 3,
        priority: 1,
        action: { type: "block" },
        condition: {
          urlFilter: "adservice",
          resourceTypes: ["script", "sub_frame", "image"],
        },
      },
      {
        id: 4,
        priority: 1,
        action: { type: "block" },
        condition: {
          urlFilter: "taboola",
          resourceTypes: ["script", "sub_frame"],
        },
      },
      {
        id: 5,
        priority: 1,
        action: { type: "block" },
        condition: {
          urlFilter: "outbrain",
          resourceTypes: ["script", "sub_frame"],
        },
      },
    ],
  });
}

function disableAdBlocking() {
  chrome.declarativeNetRequest.updateDynamicRules({
    removeRuleIds: AD_RULE_IDS,
  });
}

chrome.runtime.onMessage.addListener((msg, sender) => {
  if (msg.type === "TOGGLE_FOCUS_READ") {
    if (msg.enabled) enableAdBlocking();
    else disableAdBlocking();
  }
});
