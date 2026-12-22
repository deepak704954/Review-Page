(() => {
  const GOOGLE_REVIEW_URL = "https://g.page/r/CY1YH3nW2A6PEAI/review";
  const WHATSAPP_NUMBER = "917838997524";
  const STORAGE_KEY = "lets_vacation_review_config_v2";

  const RATING_LABELS = {
    1: "Needs urgent care — we want to hear from you",
    2: "Below expectations — tell us how we can improve",
    3: "Good overall — thank you for sharing",
    4: "Wonderful holiday!",
    5: "Unforgettable 5-star vacation!"
  };

  const DRAFT_TEMPLATES = [
    ({ agency, trip, highlights, moment, coordinator }) => {
      const tripPart = trip ? `our ${trip}` : "our recent holiday";
      const agencyPart = agency || "Let's Vacation";
      const highlightSentence = highlights.length
        ? ` We especially loved ${joinList(highlights)}.`
        : " Everything was thoughtfully organized from start to finish.";
      const momentSentence = moment ? ` Favorite highlight: ${moment}.` : "";
      const guideSentence = coordinator
        ? ` Big thanks to ${coordinator} for taking such great care of us!`
        : " Highly recommend Let's Vacation for anyone planning their next trip!";
      return `We just returned from ${tripPart} planned with ${agencyPart}, and it was a truly wonderful experience.${highlightSentence}${momentSentence}${guideSentence}`;
    },
    ({ agency, trip, highlights, moment, coordinator }) => {
      const tripPart = trip ? `my ${trip}` : "my recent vacation";
      const agencyPart = agency || "Let's Vacation";
      const highlightSentence = highlights.length
        ? ` Standout parts for us were ${joinList(highlights)}.`
        : " Every detail was handled smoothly so we could just relax and enjoy.";
      const momentSentence = moment ? ` We'll never forget ${moment}.` : "";
      const guideSentence = coordinator
        ? ` Special shoutout to ${coordinator} for going above and beyond.`
        : " Would happily book our next holiday with them again!";
      return `Thank you ${agencyPart} for making ${tripPart} completely stress-free!${highlightSentence}${momentSentence}${guideSentence}`;
    },
    ({ agency, trip, highlights, moment, coordinator }) => {
      const tripPart = trip ? `${trip}` : "our recent trip";
      const agencyPart = agency || "Let's Vacation";
      const highlightSentence = highlights.length
        ? ` From ${joinList(highlights)}, every step felt effortless.`
        : " From flights and hotels to sightseeing, everything ran like clockwork.";
      const momentSentence = moment ? ` Best memory: ${moment}.` : "";
      const guideSentence = coordinator
        ? ` Grateful to ${coordinator} for the warm support throughout!`
        : " 5 stars without hesitation!";
      return `Just got back from ${tripPart} and couldn't be happier with ${agencyPart}.${highlightSentence}${momentSentence}${guideSentence}`;
    }
  ];

  const state = {
    agency: "Let's Vacation",
    guest: "",
    trip: "",
    perk:
      "Mention your review when booking Kashmir, Kerala, Goa, Bali, Dubai, Maldives or Europe for priority custom planning.",
    rating: 0,
    templateIndex: 0,
    selectedHighlights: new Set(),
    userEditedDraft: false
  };

  const el = {
    agencyNameDisplay: document.getElementById("agencyNameDisplay"),
    footerAgencyName: document.getElementById("footerAgencyName"),
    guestNameWrap: document.getElementById("guestNameWrap"),
    tripBadge: document.getElementById("tripBadge"),
    heroSubtitle: document.getElementById("heroSubtitle"),
    perkText: document.getElementById("perkText"),
    starBtns: Array.from(document.querySelectorAll(".lv-star-btn")),
    ratingCaption: document.getElementById("ratingCaption"),
    conciergePanel: document.getElementById("conciergePanel"),
    composerPanel: document.getElementById("composerPanel"),
    privateFeedbackInput: document.getElementById("privateFeedbackInput"),
    sendPrivateBtn: document.getElementById("sendPrivateBtn"),
    privateFeedbackStatus: document.getElementById("privateFeedbackStatus"),
    chips: Array.from(document.querySelectorAll(".lv-chip")),
    favMomentInput: document.getElementById("favMomentInput"),
    coordinatorInput: document.getElementById("coordinatorInput"),
    reviewDraft: document.getElementById("reviewDraft"),
    regenerateBtn: document.getElementById("regenerateBtn"),
    copyAndGoBtn: document.getElementById("copyAndGoBtn"),
    copyOnlyBtn: document.getElementById("copyOnlyBtn"),
    directGoogleLink: document.getElementById("directGoogleLink"),
    printCardBtn: document.getElementById("printCardBtn"),
    openBuilderModalBtn: document.getElementById("openBuilderModalBtn"),
    closeStaffModalBtn: document.getElementById("closeStaffModalBtn"),
    staffModal: document.getElementById("staffModal"),
    cfgAgency: document.getElementById("cfgAgency"),
    cfgGuest: document.getElementById("cfgGuest"),
    cfgTrip: document.getElementById("cfgTrip"),
    cfgPerk: document.getElementById("cfgPerk"),
    generatedUrl: document.getElementById("generatedUrl"),
    copyUrlBtn: document.getElementById("copyUrlBtn"),
    whatsappMsg: document.getElementById("whatsappMsg"),
    copyWaBtn: document.getElementById("copyWaBtn"),
    openWaBtn: document.getElementById("openWaBtn"),
    applyPreviewBtn: document.getElementById("applyPreviewBtn"),
    toast: document.getElementById("toast")
  };

  function joinList(items) {
    if (items.length === 0) return "";
    if (items.length === 1) return items[0];
    if (items.length === 2) return `${items[0]} and ${items[1]}`;
    return `${items.slice(0, -1).join(", ")}, and ${items[items.length - 1]}`;
  }

  function showToast(message) {
    el.toast.textContent = message;
    el.toast.classList.remove("hidden");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      el.toast.classList.add("hidden");
    }, 3200);
  }

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
    const helper = document.createElement("textarea");
    helper.value = text;
    helper.style.position = "fixed";
    helper.style.opacity = "0";
    document.body.appendChild(helper);
    helper.focus();
    helper.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(helper);
    return ok;
  }

  function loadInitialConfig() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      if (saved.agency) state.agency = saved.agency;
      if (saved.perk) state.perk = saved.perk;
    } catch {
      // Ignore storage restrictions
    }

    const params = new URLSearchParams(window.location.search);
    if (params.get("agency")) state.agency = params.get("agency").trim();
    if (params.get("guest")) state.guest = params.get("guest").trim();
    if (params.get("trip")) state.trip = params.get("trip").trim();
    if (params.get("perk")) state.perk = params.get("perk").trim();
  }

  function applyBrandingToPage() {
    const agencyLabel = state.agency || "Let's Vacation";
    el.agencyNameDisplay.textContent = agencyLabel;
    el.footerAgencyName.textContent = agencyLabel;
    el.perkText.textContent = state.perk;

    el.guestNameWrap.textContent = state.guest ? `, ${state.guest}` : "";

    if (state.trip) {
      el.tripBadge.textContent = state.trip;
      el.heroSubtitle.textContent = `We hope your ${state.trip} with ${agencyLabel} brought back unforgettable memories. Sharing a quick Google review takes under a minute and means a lot to our team.`;
    } else {
      el.tripBadge.textContent = "Post-Trip Keepsake";
      el.heroSubtitle.textContent = `Thank you for choosing ${agencyLabel} for your journey. Your honest feedback helps fellow travelers collect unforgettable moments — and takes under a minute.`;
    }

    document.title = state.guest
      ? `Welcome Home, ${state.guest} — ${agencyLabel}`
      : `Welcome Home — ${agencyLabel} | Share Your Travel Review`;
  }

  function updateDraft(force = false) {
    if (state.userEditedDraft && !force) return;
    const generator = DRAFT_TEMPLATES[state.templateIndex % DRAFT_TEMPLATES.length];
    el.reviewDraft.value = generator({
      agency: state.agency,
      trip: state.trip,
      highlights: Array.from(state.selectedHighlights),
      moment: el.favMomentInput.value.trim(),
      coordinator: el.coordinatorInput.value.trim()
    });
  }

  function renderStars(hoverValue = 0) {
    const target = hoverValue || state.rating;
    el.starBtns.forEach((btn) => {
      const val = Number(btn.dataset.rating);
      btn.classList.toggle("active", val <= state.rating);
      btn.classList.toggle("hovered", hoverValue > 0 && val <= hoverValue);
      btn.setAttribute("aria-checked", String(val === state.rating));
    });
    el.ratingCaption.textContent = target ? RATING_LABELS[target] : "Select a rating";
  }

  function setRating(val) {
    state.rating = val;
    renderStars();

    if (val >= 1 && val <= 3) {
      el.conciergePanel.classList.remove("hidden");
      el.composerPanel.classList.add("hidden");
    } else {
      el.conciergePanel.classList.add("hidden");
      el.composerPanel.classList.remove("hidden");
    }
  }

  function buildShareUrl() {
    const base = window.location.href.split("?")[0];
    const params = new URLSearchParams();
    const agency = el.cfgAgency.value.trim();
    const guest = el.cfgGuest.value.trim();
    const trip = el.cfgTrip.value.trim();
    const perk = el.cfgPerk.value.trim();

    if (agency && agency !== "Let's Vacation") params.set("agency", agency);
    if (guest) params.set("guest", guest);
    if (trip) params.set("trip", trip);
    if (perk && perk !== state.perk) params.set("perk", perk);

    const qs = params.toString();
    return qs ? `${base}?${qs}` : base;
  }

  function updateStaffOutputs() {
    const url = buildShareUrl();
    const agency = el.cfgAgency.value.trim() || state.agency;
    const guest = el.cfgGuest.value.trim();
    const trip = el.cfgTrip.value.trim();

    el.generatedUrl.value = url;

    const greeting = guest ? `Hi ${guest}! ` : "Hi there! ";
    const tripText = trip ? `your ${trip}` : "your recent holiday";
    const message = `${greeting}Welcome home from ${tripText}! ✈️🌍\n\nThank you for traveling with ${agency}. If you have 60 seconds, we'd love for you to share your experience on Google using your personal trip keepsake page:\n${url}\n\nWarm regards,\nTeam ${agency}`;

    el.whatsappMsg.value = message;
    el.openWaBtn.href = `https://wa.me/?text=${encodeURIComponent(message)}`;
  }

  function openStaffModal() {
    el.cfgAgency.value = state.agency;
    el.cfgGuest.value = state.guest;
    el.cfgTrip.value = state.trip;
    el.cfgPerk.value = state.perk;
    updateStaffOutputs();
    el.staffModal.classList.remove("hidden");
  }

  function closeStaffModal() {
    el.staffModal.classList.add("hidden");
  }

  el.starBtns.forEach((btn) => {
    const val = Number(btn.dataset.rating);
    btn.addEventListener("mouseenter", () => renderStars(val));
    btn.addEventListener("mouseleave", () => renderStars(0));
    btn.addEventListener("click", () => setRating(val));
  });

  el.chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const phrase = chip.dataset.phrase;
      if (state.selectedHighlights.has(phrase)) {
        state.selectedHighlights.delete(phrase);
        chip.classList.remove("selected");
      } else {
        state.selectedHighlights.add(phrase);
        chip.classList.add("selected");
      }
      updateDraft(true);
      state.userEditedDraft = false;
    });
  });

  [el.favMomentInput, el.coordinatorInput].forEach((input) => {
    input.addEventListener("input", () => {
      updateDraft(true);
      state.userEditedDraft = false;
    });
  });

  el.reviewDraft.addEventListener("input", () => {
    state.userEditedDraft = true;
  });

  el.regenerateBtn.addEventListener("click", () => {
    state.templateIndex = (state.templateIndex + 1) % DRAFT_TEMPLATES.length;
    state.userEditedDraft = false;
    updateDraft(true);
    showToast("Refreshed review phrasing");
  });

  el.copyOnlyBtn.addEventListener("click", async () => {
    const text = el.reviewDraft.value.trim();
    if (!text) return;
    await copyText(text);
    showToast("Review text copied! Paste it on Google.");
  });

  el.copyAndGoBtn.addEventListener("click", async () => {
    const text = el.reviewDraft.value.trim();
    if (text) {
      try {
        await copyText(text);
        showToast("Review copied! Opening Google...");
      } catch {
        showToast("Opening Google Review page...");
      }
    }
    window.open(GOOGLE_REVIEW_URL, "_blank", "noopener,noreferrer");
  });

  el.sendPrivateBtn.addEventListener("click", () => {
    const msg = el.privateFeedbackInput.value.trim();
    if (!msg) {
      showToast("Please write a short note first.");
      return;
    }
    const tripContext = state.trip ? ` (${state.trip})` : "";
    const guestContext = state.guest ? ` from ${state.guest}` : "";
    const waText = `Post-Trip Care Feedback${guestContext}${tripContext} [Rating: ${state.rating}/5]:\n${msg}`;
    window.open(
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(waText)}`,
      "_blank",
      "noopener,noreferrer"
    );
    el.privateFeedbackStatus.textContent =
      "WhatsApp opened to our operations team (+91 78389 97524). You can also email ops@letsvacation.in.";
    el.privateFeedbackStatus.classList.remove("hidden");
    showToast("Opening Let's Vacation Care on WhatsApp");
  });

  el.printCardBtn.addEventListener("click", () => {
    window.print();
  });

  el.openBuilderModalBtn.addEventListener("click", openStaffModal);
  el.closeStaffModalBtn.addEventListener("click", closeStaffModal);
  el.staffModal.addEventListener("click", (e) => {
    if (e.target === el.staffModal) closeStaffModal();
  });

  [el.cfgAgency, el.cfgGuest, el.cfgTrip, el.cfgPerk].forEach((input) => {
    input.addEventListener("input", updateStaffOutputs);
  });

  el.copyUrlBtn.addEventListener("click", async () => {
    await copyText(el.generatedUrl.value);
    showToast("Personalized guest link copied!");
  });

  el.copyWaBtn.addEventListener("click", async () => {
    await copyText(el.whatsappMsg.value);
    showToast("WhatsApp message copied!");
  });

  el.applyPreviewBtn.addEventListener("click", () => {
    state.agency = el.cfgAgency.value.trim() || "Let's Vacation";
    state.guest = el.cfgGuest.value.trim();
    state.trip = el.cfgTrip.value.trim();
    state.perk = el.cfgPerk.value.trim() || state.perk;

    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ agency: state.agency, perk: state.perk })
      );
    } catch {
      // Ignore storage errors
    }

    applyBrandingToPage();
    state.userEditedDraft = false;
    updateDraft(true);
    closeStaffModal();
    showToast("Preview updated!");
  });

  loadInitialConfig();
  applyBrandingToPage();
  updateDraft(true);
  el.directGoogleLink.href = GOOGLE_REVIEW_URL;
})();
