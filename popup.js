const toggle = document.getElementById("toggle");

// Load saved state
chrome.storage.sync.get(["focusReadEnabled"], (result) => {
  toggle.checked = result.focusReadEnabled !== false; // default true
});

// Save state on toggle
toggle.addEventListener("change", () => {
  chrome.runtime.sendMessage({
    type: "TOGGLE_FOCUS_READ",
    enabled: toggle.checked,
  });
  if (!toggle.checked) alert("Reload page to fully restore ads");
  chrome.storage.sync.set({
    focusReadEnabled: toggle.checked,
  });
});
