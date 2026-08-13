const SITE_PASSWORD = "bethanybday";
const UNLOCK_KEY = "bethany-bday-unlocked";

const unlock = () => {
  document.body.classList.remove("is-locked");
  const gate = document.getElementById("gate");
  if (gate) gate.hidden = true;
};

const initGate = () => {
  if (sessionStorage.getItem(UNLOCK_KEY) === "1") {
    unlock();
    return;
  }

  const form = document.getElementById("gate-form");
  const input = document.getElementById("gate-password");
  const error = document.getElementById("gate-error");
  if (!form || !input) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const value = input.value.trim();
    if (value.toLowerCase() === SITE_PASSWORD) {
      sessionStorage.setItem(UNLOCK_KEY, "1");
      unlock();
      return;
    }
    error.hidden = false;
    input.select();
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
