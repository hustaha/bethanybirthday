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
