const advice = [
  "Não precisas de fazer tudo hoje. Escolhe uma coisa importante, faz uma pausa e reconhece o teu esforço.",
  "Hoje, oferece a ti própria cinco minutos de calma. Também mereces estar na tua lista de prioridades.",
  "Não compares o teu capítulo com o de outra pessoa. Cada caminho tem o seu ritmo.",
  "Procura uma pequena coisa bonita à tua volta. Às vezes, a alegria começa por reparar.",
  "Fala contigo com carinho. Estás a fazer o melhor que consegues com aquilo que tens hoje.",
  "Descansar não é perder tempo: é uma forma de cuidar de ti."
];

const adviceText = document.getElementById("daily-advice");
document.getElementById("new-advice").addEventListener("click", () => {
  let next = advice[Math.floor(Math.random() * advice.length)];
  if (next === adviceText.textContent) next = advice[(advice.indexOf(next) + 1) % advice.length];
  adviceText.textContent = next;
});

const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector(".main-nav");
menuButton.addEventListener("click", () => {
  const isOpen = nav.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(isOpen));
  menuButton.setAttribute("aria-label", isOpen ? "Fechar menu" : "Abrir menu");
});
nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  nav.classList.remove("open");
  menuButton.setAttribute("aria-expanded", "false");
}));

const form = document.getElementById("journal-form");
const fields = ["feeling", "smile", "today", "grateful"];
const storageKey = "agenda-felicidade-v1";

function loadEntry() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "{}");
    fields.forEach(name => { form.elements[name].value = saved[name] || ""; });
  } catch (error) {
    console.warn("Não foi possível carregar a agenda guardada.", error);
  }
}
form.addEventListener("submit", event => {
  event.preventDefault();
  const entry = {};
  fields.forEach(name => { entry[name] = form.elements[name].value.trim(); });
  try {
    localStorage.setItem(storageKey, JSON.stringify(entry));
    document.getElementById("save-status").textContent = "A tua página ficou guardada neste dispositivo. ♡";
  } catch (error) {
    document.getElementById("save-status").textContent = "Não foi possível guardar. Verifica as definições do navegador.";
  }
});
document.getElementById("clear-entry").addEventListener("click", () => {
  form.reset();
  localStorage.removeItem(storageKey);
  document.getElementById("save-status").textContent = "Os campos foram limpos.";
});
document.getElementById("year").textContent = new Date().getFullYear();
loadEntry();
