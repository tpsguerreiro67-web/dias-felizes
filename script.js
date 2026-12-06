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
const storageKey = "agenda-felicidade-v2";
const legacyStorageKey = "agenda-felicidade-v1";
const dateInput = document.createElement("input");
dateInput.type = "date";
dateInput.id = "entry-date";
dateInput.name = "entry-date";
dateInput.required = true;

const dateLabel = document.createElement("label");
dateLabel.className = "date-label";
dateLabel.append("Data da página");
dateLabel.append(dateInput);
form.insertBefore(dateLabel, form.firstElementChild);

const entriesSection = document.createElement("section");
entriesSection.className = "agenda-board";
entriesSection.setAttribute("aria-labelledby", "saved-entries-title");
entriesSection.innerHTML = '<h3 id="saved-entries-title">Dias guardados</h3><p class="entries-empty">As páginas que guardares vão aparecer aqui, organizadas por data.</p><ol class="agenda-list"></ol>';
form.parentElement.insertBefore(entriesSection, form);

const saveButton = form.querySelector('button[type="submit"]');
saveButton.textContent = "Guardar na agenda";

function todayISO() {
  const now = new Date();
  const localDate = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return localDate.toISOString().slice(0, 10);
}

function readEntries() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "{}");
    if (Object.keys(saved).length) return saved;
    const legacy = JSON.parse(localStorage.getItem(legacyStorageKey) || "{}");
    if (fields.some(name => legacy[name])) {
      const migrated = { [todayISO()]: legacy };
      localStorage.setItem(storageKey, JSON.stringify(migrated));
      return migrated;
    }
  } catch (error) {
    console.warn("Não foi possível carregar a agenda guardada.", error);
  }
  return {};
}

function formatDate(value) {
  if (!value) return "Data sem registo";
  return new Intl.DateTimeFormat("pt-PT", { dateStyle: "long", timeZone: "UTC" })
    .format(new Date(value + "T12:00:00Z"));
}

let entries = readEntries();

function loadSelectedEntry() {
  const saved = entries[dateInput.value] || {};
  fields.forEach(name => { form.elements[name].value = saved[name] || ""; });
  document.getElementById("save-status").textContent = "";
}

function renderEntries() {
  const list = entriesSection.querySelector(".agenda-list");
  const empty = entriesSection.querySelector(".entries-empty");
  list.replaceChildren();
  const dates = Object.keys(entries).filter(date => fields.some(name => entries[date][name]))
    .sort((a, b) => b.localeCompare(a));
  empty.hidden = dates.length > 0;
  dates.forEach(date => {
    const item = document.createElement("li");
    item.className = "agenda-entry";

    const marker = document.createElement("div");
    marker.className = "agenda-date";
    const day = document.createElement("span");
    day.className = "agenda-day";
    day.textContent = new Intl.DateTimeFormat("pt-PT", { day: "2-digit", timeZone: "UTC" })
      .format(new Date(date + "T12:00:00Z"));
    const month = document.createElement("span");
    month.className = "agenda-month";
    month.textContent = new Intl.DateTimeFormat("pt-PT", { month: "short", timeZone: "UTC" })
      .format(new Date(date + "T12:00:00Z")).replace(".", "");
    marker.append(day, month);

    const details = document.createElement("div");
    details.className = "agenda-details";
    const heading = document.createElement("h4");
    heading.textContent = formatDate(date);
    const preview = document.createElement("p");
    const firstNote = fields.map(name => entries[date][name]).find(value => value && value.trim());
    preview.textContent = firstNote ? firstNote.trim() : "Página sem notas.";
    details.append(heading, preview);

    const button = document.createElement("button");
    button.type = "button";
    button.className = "agenda-open";
    button.textContent = "Abrir";
    button.setAttribute("aria-label", "Abrir página de " + formatDate(date));
    button.addEventListener("click", () => {
      dateInput.value = date;
      loadSelectedEntry();
      dateInput.scrollIntoView({ behavior: "smooth", block: "center" });
      dateInput.focus({ preventScroll: true });
    });

    item.append(marker, details, button);
    list.append(item);
  });
}

dateInput.value = todayISO();
dateInput.addEventListener("change", loadSelectedEntry);
form.addEventListener("submit", event => {
  event.preventDefault();
  const entry = {};
  fields.forEach(name => { entry[name] = form.elements[name].value.trim(); });
  try {
    entries[dateInput.value] = entry;
    localStorage.setItem(storageKey, JSON.stringify(entries));
    renderEntries();
    document.getElementById("save-status").textContent = "A página de " + formatDate(dateInput.value) + " ficou guardada neste dispositivo. ♡";
  } catch (error) {
    document.getElementById("save-status").textContent = "Não foi possível guardar. Verifica as definições do navegador.";
  }
});
document.getElementById("clear-entry").addEventListener("click", () => {
  form.reset();
  dateInput.value = todayISO();
  delete entries[dateInput.value];
  localStorage.setItem(storageKey, JSON.stringify(entries));
  renderEntries();
  document.getElementById("save-status").textContent = "A página deste dia foi limpa.";
});
document.getElementById("year").textContent = new Date().getFullYear();
renderEntries();
loadSelectedEntry();
