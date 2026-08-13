const SITE_PASSWORD = "bethanybday";
const UNLOCK_KEY = "bethany-bday-unlocked";

const unlock = () => {
  document.body.classList.remove("is-locked");
  const gate = document.getElementById("gate");
  if (gate) {
    gate.hidden = true;
    gate.style.display = "none";
  }
};

const rememberUnlock = () => {
  try {
    sessionStorage.setItem(UNLOCK_KEY, "1");
  } catch (_) {
    /* private browsing, etc. */
  }
};

const wasUnlocked = () => {
  try {
    return sessionStorage.getItem(UNLOCK_KEY) === "1";
  } catch (_) {
    return false;
  }
};

const normalize = (value) =>
  value
    .normalize("NFKC")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "");

const initGate = () => {
  if (wasUnlocked()) {
    unlock();
    return;
  }

  const form = document.getElementById("gate-form");
  const input = document.getElementById("gate-password");
  const error = document.getElementById("gate-error");
  if (!form || !input) {
    unlock();
    return;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const value = normalize(input.value);
    if (value === SITE_PASSWORD) {
      rememberUnlock();
      unlock();
      return;
    }
    if (error) error.hidden = false;
    input.value = "";
    input.focus();
  });

  input.focus();
};

const reveal = (entries, observer) => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    entry.target.classList.add("is-in");
    observer.unobserve(entry.target);
  }
};

const observer = new IntersectionObserver(reveal, {
  threshold: 0.28,
  rootMargin: "0px 0px -8% 0px",
});

document.querySelectorAll(".stop, .note-inner").forEach((el) => {
  observer.observe(el);
});

initGate();
