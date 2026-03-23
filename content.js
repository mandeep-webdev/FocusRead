chrome.storage.sync.get(["focusReadEnabled"], (result) => {
  const enabled = result.focusReadEnabled !== false;
  if (!enabled) {
    console.log("FocusRead: disabled by user");
    return;
  }
  initFocusRead();
});

// Utility: check if element is visible
function isVisible(el) {
  const style = getComputedStyle(el);
  return (
    style.display !== "none" &&
    style.visibility !== "hidden" &&
    el.offsetHeight > 0
  );
}

// Detect likely ads
function looksLikeAd(el) {
  const cls = (el.className || "").toLowerCase();
  const id = (el.id || "").toLowerCase();

  return (
    cls.includes("ad") ||
    cls.includes("ads") ||
    cls.includes("adsbox") ||
    cls.includes("ad-slot") ||
    cls.includes("advert") ||
    id.includes("ad") ||
    el.tagName === "IFRAME"
  );
}

// Anchor: first readable paragraph
function getFirstParagraphTop() {
  const p = document.querySelector("p");
  return p ? p.getBoundingClientRect().top : Infinity;
}

// Should hide an element
function shouldHideAd(el) {
  if (!isVisible(el)) return false;

  const rect = el.getBoundingClientRect();
  const firstPT = getFirstParagraphTop();

  const isAd = looksLikeAd(el);
  const isAboveContent = rect.top < firstPT;
  const isNotArticleSized = rect.height < window.innerHeight * 0.6;

  return isAd && isAboveContent && isNotArticleSized;
}

// Recursive ad removal (handles shadow DOM)
function removeAds(root = document) {
  const elements = root.querySelectorAll("div, section, aside, iframe");

  elements.forEach((el) => {
    if (shouldHideAd(el)) {
      el.style.display = "none";
      console.log("FocusRead: ad removed", el);
    }
    // Shadow DOM
    if (el.shadowRoot) removeAds(el.shadowRoot);
  });

  // Text-based placeholders
  root.querySelectorAll("div, section").forEach((el) => {
    const text = el.innerText?.trim().toLowerCase();
    if (text === "advertisement" || text === "sponsored") {
      el.style.display = "none";
    }
  });
}

// Sticky, floating, popup ads
function removeFixedAds() {
  document.querySelectorAll("*").forEach((el) => {
    const style = getComputedStyle(el);
    if (
      (style.position === "fixed" || style.position === "sticky") &&
      el.offsetHeight < window.innerHeight * 0.5 &&
      looksLikeAd(el)
    ) {
      el.style.display = "none";
    }
  });
}

// Main function
function initFocusRead() {
  // Initial cleanup
  removeAds();
  removeFixedAds();

  // Mutation observer: handle dynamic/lazy-loaded content
  const observer = new MutationObserver((mutations) => {
    mutations.forEach((m) => {
      if (m.addedNodes) {
        m.addedNodes.forEach((node) => {
          if (node.nodeType === 1) {
            removeAds(node);
            removeFixedAds();
          }
        });
      }
      if (m.type === "attributes") {
        removeAds(m.target);
        removeFixedAds();
      }
    });
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
  });

  // Optional: periodic scan to catch hard-to-catch lazy ads
  setInterval(() => {
    removeAds();
    removeFixedAds();
  }, 1000);

  // Optional: scroll-triggered ads
  window.addEventListener("scroll", () => {
    removeAds();
    removeFixedAds();
  });
}
