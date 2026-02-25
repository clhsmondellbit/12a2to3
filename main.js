const filterGroups = [...document.querySelectorAll("[data-filter-group]")];
const cards = [...document.querySelectorAll(".place-card")];
const countEl = document.querySelector("[data-count]");
const feedbackButtons = [...document.querySelectorAll(".submit-feedback")];

const applyFilters = () => {
  const activeFilters = {};
  filterGroups.forEach((group) => {
    const activeChip = group.querySelector(".chip.active");
    activeFilters[group.dataset.filterGroup] = activeChip?.dataset.value || "all";
  });

  let visibleCount = 0;
  cards.forEach((card) => {
    const matches = Object.entries(activeFilters).every(([key, value]) => {
      if (value === "all") return true;
      return card.dataset[key] === value;
    });

    card.hidden = !matches;
    if (matches) visibleCount += 1;
  });

  if (countEl) {
    countEl.textContent = visibleCount;
  }
};

filterGroups.forEach((group) => {
  group.addEventListener("click", (event) => {
    const target = event.target.closest(".chip");
    if (!target) return;

    group.querySelectorAll(".chip").forEach((chip) => chip.classList.remove("active"));
    target.classList.add("active");
    applyFilters();
  });
});

applyFilters();

const feedbackKey = (id) => `feedback-${id}`;

const escapeHtml = (value) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#39;");

const updateFeedbackCount = (id) => {
  const countEl = document.querySelector(`[data-feedback-count="${id}"]`);
  if (!countEl) return;
  const raw = localStorage.getItem(feedbackKey(id));
  const items = raw ? JSON.parse(raw) : [];
  countEl.textContent = `${items.length} góp ý`;
};

const renderFeedbackList = (id) => {
  const listEl = document.querySelector(`[data-feedback-list="${id}"]`);
  if (!listEl) return;
  const raw = localStorage.getItem(feedbackKey(id));
  const items = raw ? JSON.parse(raw) : [];

  if (!items.length) {
    listEl.textContent = "Chưa có góp ý.";
    listEl.classList.add("empty");
    return;
  }

  listEl.classList.remove("empty");
  listEl.innerHTML = items
    .slice(-2)
    .reverse()
    .map((item) => `<div class="feedback-item">${escapeHtml(item.text)}</div>`)
    .join("");
};

const saveFeedback = (id, value) => {
  if (!value.trim()) return false;
  const raw = localStorage.getItem(feedbackKey(id));
  const items = raw ? JSON.parse(raw) : [];
  items.push({ text: value.trim(), at: Date.now() });
  localStorage.setItem(feedbackKey(id), JSON.stringify(items));
  updateFeedbackCount(id);
  renderFeedbackList(id);
  return true;
};

cards.forEach((card) => {
  const id = card.dataset.id;
  if (id) {
    updateFeedbackCount(id);
    renderFeedbackList(id);
  }
});

feedbackButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const targetId = button.dataset.target;
    if (!targetId) return;
    const textarea = document.getElementById(targetId);
    if (!textarea) return;
    const card = button.closest(".place-card");
    const placeId = card?.dataset.id;
    if (!placeId) return;
    const saved = saveFeedback(placeId, textarea.value);
    if (saved) {
      textarea.value = "";
      textarea.blur();
      renderFeedbackList(placeId);
      const statusEl = document.querySelector(`[data-feedback-status="${placeId}"]`);
      if (statusEl) {
        statusEl.textContent = "Đã gửi góp ý. Cảm ơn!";
        setTimeout(() => {
          statusEl.textContent = "";
        }, 2000);
      }
    }
  });
});
