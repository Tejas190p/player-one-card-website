document.getElementById("year").textContent = new Date().getFullYear();

(() => {
  const offerDurationMs = 5 * 60 * 1000;
  const storageKey = "playerOneFirstCardOfferDeadlineV4";
  const now = Date.now();
  let deadline;

  if (location.protocol === "file:" && new URLSearchParams(location.search).has("previewOffer")) {
    try {
      localStorage.removeItem(storageKey);
    } catch (_) {
      // The normal in-memory timer below still works for a local preview.
    }
  }

  try {
    const savedDeadline = Number(localStorage.getItem(storageKey));
    if (Number.isFinite(savedDeadline) && savedDeadline > 0) {
      deadline = savedDeadline;
    } else {
      deadline = now + offerDurationMs;
      localStorage.setItem(storageKey, String(deadline));
    }
  } catch (_) {
    deadline = now + offerDurationMs;
  }

  const modal = document.getElementById("offer-modal");
  const offerLink = document.getElementById("offer-order-link");
  const activeItems = [...document.querySelectorAll("[data-offer-active]")];
  const endedItems = [...document.querySelectorAll("[data-offer-ended]")];
  const timers = [
    document.getElementById("offer-countdown-top"),
    document.getElementById("offer-countdown-header"),
    document.getElementById("offer-countdown-modal")
  ].filter(Boolean);

  function formatTime(milliseconds) {
    const seconds = Math.ceil(milliseconds / 1000);
    const minutes = Math.floor(seconds / 60);
    return String(minutes).padStart(2, "0") + ":" + String(seconds % 60).padStart(2, "0");
  }

  function whatsappUrl(message) {
    return "https://wa.me/919359964003?text=" + encodeURIComponent(message);
  }

  function updateOffer() {
    const remaining = Math.max(0, deadline - Date.now());
    const active = remaining > 0;

    activeItems.forEach(item => { item.hidden = !active; });
    endedItems.forEach(item => { item.hidden = active; });
    timers.forEach(timer => {
      timer.textContent = active ? formatTime(remaining) : "00:00";
    });

    const ring = document.querySelector(".offer-timer-ring");
    if (ring) {
      const progress = Math.max(0, Math.min(100, (remaining / offerDurationMs) * 100));
      ring.style.setProperty("--offer-progress", progress + "%");
    }

    if (offerLink) {
      if (active) {
        offerLink.href = whatsappUrl("Hi! I want to claim the first-card offer of Rs 249. Please confirm delivery for my pincode.");
        offerLink.innerHTML = "Claim ₹249 on WhatsApp <span>↗</span>";
      } else {
        offerLink.href = whatsappUrl("Hi! I’d like to order a custom player card at the regular price of Rs 499 plus delivery. Please confirm the delivery charge for my pincode.");
        offerLink.innerHTML = "Order at ₹499 on WhatsApp <span>↗</span>";
      }
    }

    document.querySelectorAll("[data-offer-order]").forEach(link => {
      link.href = active
        ? whatsappUrl("Hi! I want to order a custom player card and claim the first-card offer of Rs 249. Please confirm delivery for my pincode.")
        : whatsappUrl("Hi! I’d like to order a custom player card at the regular price of Rs 499 plus delivery. Please confirm delivery for my pincode.");
    });

    return active;
  }

  updateOffer();
  const countdown = window.setInterval(() => {
    if (!updateOffer()) window.clearInterval(countdown);
  }, 1000);

  if (!modal) return;

  const closeButtons = modal.querySelectorAll(".offer-close, .offer-later");
  let previousFocus;

  function closeOffer() {
    modal.hidden = true;
    document.body.classList.remove("offer-open");
    if (previousFocus) previousFocus.focus();
  }

  closeButtons.forEach(button => button.addEventListener("click", closeOffer));
  modal.addEventListener("click", event => {
    if (event.target === modal) closeOffer();
  });
  modal.addEventListener("keydown", event => {
    if (event.key === "Escape") closeOffer();
    if (event.key === "Tab") {
      const focusable = [...modal.querySelectorAll("a[href], button:not([disabled])")];
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  window.setTimeout(() => {
    previousFocus = document.activeElement;
    modal.hidden = false;
    document.body.classList.add("offer-open");
    modal.querySelector(".offer-close").focus();
    updateOffer();
  }, 5000);
})();

