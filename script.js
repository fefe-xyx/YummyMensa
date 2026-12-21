// JavaScript legt fest, was die Seite TUT.
// Eine "Funktion" ist ein benannter Arbeitsschritt, den man immer wieder aufrufen kann.
 
// $("list") holt das HTML-Element mit id="list". Nur eine Abkürzung.
const $ = id => document.getElementById(id);
 
// --- Daten, die sich die Seite merkt ---
const DEFAULT_API = "https://studi-futter.rocket-meals.de/rocket-meals/api";
let api = DEFAULT_API; // aktuelle API-Adresse
let markings = [];     // Markierungen (vegan, Gluten, ...)
let offers = [];       // Gerichte des gewählten Tages
let run = 0;           // zählt die Ladevorgänge
const filters = new Map(); // Markierung -> 1 (nur mit) oder 2 (ohne)
let profile = null;        // Antworten aus dem Onboarding: { diet, allergens, role }
 
// Kleiner Speicher im Browser. try/catch fängt Fehler ab, falls Speichern verboten ist.
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch {} }
};
 
// saveFilters: merkt sich die gewählten Filter im Browser.
function saveFilters() {
  store.set("filters", JSON.stringify([...filters])); // Map in Text umwandeln
}
 
// chip: baut einen Filterknopf für eine Markierung.
function chip(m) {
  const b = document.createElement("button");
  const state = filters.get(m.id) || 0;
  b.textContent = translated(m);
  b.dataset.s = state; // bestimmt das Aussehen (siehe style.css)
  b.title = ["Kein Filter", "Nur mit", "Ohne"][state];
  // Beim Klick: aus -> nur mit -> ohne -> aus
  b.onclick = () => {
    if (state === 2) filters.delete(m.id);
    else filters.set(m.id, state + 1);
    saveFilters();
    render();
  };
  return b;
}
 
// get: fragt die API nach einer Sammlung, z. B. "canteens" (Mensen).
// "async/await" bedeutet: auf die Antwort aus dem Internet warten.
async function get(collection, params) {
  // limit: -1 heißt "alle Einträge". URLSearchParams baut den Teil nach dem "?".
  const res = await fetch(api + "/items/" + collection + "?" + new URLSearchParams({ limit: -1, ...params }));
  if (!res.ok) throw new Error("Server antwortet mit " + res.status); // Fehler melden
  return (await res.json()).data; // Antwort lesen; die Liste steht unter "data"
}
 
// translated: liefert den deutschen Namen, sonst den Ersatznamen "alias".
// Das "?." verhindert einen Absturz, wenn etwas fehlt.
function translated(x) {
  const german = x?.translations?.find(t => t.languages_code?.startsWith("de"));
  return german?.name || x?.alias || "";
}
 
// fail: zeigt eine Fehlermeldung auf der Seite.
function fail(e) {
  $("status").textContent = "Laden fehlgeschlagen: " + e.message;
}
 
// init: läuft beim Start. Lädt Mensen und Markierungen, danach die Gerichte.
async function init() {
  $("status").textContent = "Lade …";
  offers = []; markings = []; filters.clear(); // alte Daten löschen
  $("canteen").replaceChildren();
  render();
  try {
    // Beide Anfragen gleichzeitig starten, das spart Zeit
    const [canteens, marks] = await Promise.all([
      get("canteens", { fields: "*" }),
      get("markings", { fields: "*,translations.*" })
    ]);
    // Entwürfe und archivierte Einträge aussortieren
    markings = marks.filter(m => !["draft", "archived"].includes(m.status));
    canteens
      .filter(c => !["draft", "archived"].includes(c.status))
      .sort((a, b) => (a.sort ?? 999) - (b.sort ?? 999)) // Reihenfolge der API
      .forEach(c => $("canteen").add(new Option(c.alias || "Mensa", c.id))); // ins Auswahlfeld
    // Gespeicherte Filter zurückholen (nur Markierungen, die es noch gibt)
    for (const [mid, state] of JSON.parse(store.get("filters") || "[]"))
      if (markings.some(m => m.id === mid)) filters.set(mid, state);
    // Zuletzt gewählte Mensa wieder auswählen
    const saved = store.get("canteen");
    if ([...$("canteen").options].some(o => o.value === saved)) $("canteen").value = saved;
    $("status").textContent = "";
    // Profil aus dem Browser lesen. Gibt es eins, zeigen wir die Hauptseite, sonst das Onboarding.
    try { profile = JSON.parse(store.get("profile")); } catch { profile = null; }
    if (profile) await showApp(); else showOnboarding();
  } catch (e) { fail(e); }
}
 
// loadOffers: lädt die Gerichte für die gewählte Mensa und das Datum.
async function loadOffers() {
  const id = $("canteen").value;
  const day = $("date").value;
  const mine = ++run; // Nummer dieses Ladevorgangs
  if (!id || !day) return; // ohne Mensa oder Datum nichts tun
  store.set("canteen", id);
  $("status").textContent = "Lade …";
  offers = []; render();
  // Filter für die API: diese Mensa UND (dieses Datum ODER dauerhaftes Angebot)
  const filter = { _and: [
    { canteen: { _eq: id } },
    { _or: [
      { _and: [{ date: { _gte: day } }, { date: { _lte: day } }] },
      { date: { _null: true } }
    ] }
  ] };
  try {
    const data = await get("foodoffers", {
      fields: "*,markings.*,food.*,food.translations.*",
      filter: JSON.stringify(filter) // Objekt in Text umwandeln
    });
    if (mine !== run) return; // inzwischen wurde neu gewählt: Antwort ignorieren
    offers = data.filter(o => !o.is_component); // Bestandteile anderer Gerichte weglassen
    $("status").textContent = offers.length ? "" : "Für diesen Tag gibt es keine Angebote.";
    render();
  } catch (e) { if (mine === run) fail(e); }
}
 
// render: zeichnet Filterknöpfe und Gerichteliste neu.
function render() {
  // ids: welche Markierungen hat ein Gericht?
  const ids = o => (o.markings || []).map(m => m.markings_id);
  const used = new Set(offers.flatMap(ids)); // alle, die heute vorkommen
 
  // 1. Filterknöpfe bauen (nur Markierungen, die heute vorkommen oder aktiv sind)
  $("chips").replaceChildren(...markings.filter(m => used.has(m.id) || filters.has(m.id)).map(chip));
 
  // 2. Gerichte aussuchen, die zur Suche und zu allen Filtern passen
  const q = $("search").value.toLowerCase(); // Groß-/Kleinschreibung egal
  const hits = offers.filter(o =>
    (translated(o.food) || o.alias || "").toLowerCase().includes(q) &&
    [...filters].every(([id, s]) => ids(o).includes(id) === (s === 1)) &&
    dietOk(o, ids)); // passt das Gericht zur Ernährungsweise?
 
  // 3. Für jedes Gericht einen Listeneintrag bauen
  const items = hits.map(o => {
    const li = document.createElement("li");
    const left = document.createElement("div");
    const info = document.createElement("small");
    info.textContent = markings.filter(m => ids(o).includes(m.id)).map(translated).join(", ");
    left.append(translated(o.food) || o.alias || "Ohne Namen", info);
    const price = document.createElement("strong");
    // Je nach Rolle gibt es einen anderen Preis: price_student, price_employee oder price_guest
    const value = o["price_" + (profile?.role || "student")];
    if (value != null) // Preis nur zeigen, wenn es einen gibt
      price.textContent = Number(value).toLocaleString("de-DE", { style: "currency", currency: "EUR" });
    li.append(left, price);
    return li;
  });
  $("list").replaceChildren(...items);
  if (offers.length && !hits.length) $("list").textContent = "Kein Gericht passt. Ändere Suche oder Filter.";
}
 
// dietMarkingIds: sucht alle Markierungen, in deren Name ein Wort vorkommt (z. B. "vegan").
// Die API hat dafür kein eigenes Feld, deshalb vergleichen wir die Namen.
function dietMarkingIds(word) {
  return markings
    .filter(m => [m.alias, m.external_identifier, translated(m)].join(" ").toLowerCase().includes(word))
    .map(m => m.id);
}
 
// dietOk: passt ein Gericht zur gewählten Ernährungsweise?
// Vegan -> Gericht muss "vegan" tragen. Vegetarisch -> "vegetarisch" oder "vegan".
function dietOk(o, ids) {
  const diet = profile?.diet;
  if (!diet || diet === "all") return true;
  const allowed = new Set(dietMarkingIds("vegan"));
  if (diet === "vegetarian") dietMarkingIds("vegetar").forEach(id => allowed.add(id));
  if (!allowed.size) return true; // die API kennt keine passende Markierung: nicht filtern
  return ids(o).some(id => allowed.has(id));
}
 
// showOnboarding: zeigt die Fragen-Seite und füllt die Allergen-Kästchen.
function showOnboarding() {
  $("app").hidden = true;
  $("onboarding").hidden = false;
  // vegan/vegetarisch sind Ernährungsweisen (Frage 1), also nicht in der Allergenliste
  const dietIds = new Set([...dietMarkingIds("vegan"), ...dietMarkingIds("vegetar")]);
  const boxes = markings.filter(m => !dietIds.has(m.id)).map(m => {
    const label = document.createElement("label");
    const box = document.createElement("input");
    box.type = "checkbox";
    box.value = m.id;
    box.checked = profile?.allergens?.includes(m.id) || false; // frühere Auswahl übernehmen
    label.append(box, " " + translated(m));
    return label;
  });
  $("allergenList").replaceChildren(...boxes);
  // Beim Ändern des Profils die gespeicherten Antworten wieder ankreuzen
  if (profile) {
    for (const name of ["diet", "role"]) {
      const radio = document.querySelector(`input[name="${name}"][value="${profile[name]}"]`);
      if (radio) radio.checked = true;
    }
  }
}
 
// showApp: versteckt die Fragen, zeigt die Hauptseite und lädt die Gerichte.
async function showApp() {
  $("onboarding").hidden = true;
  $("app").hidden = false;
  const roles = { student: "Student", employee: "Mitarbeiter", guest: "Gast" };
  const diets = { all: "isst alles", vegetarian: "vegetarisch", vegan: "vegan" };
  $("profileInfo").textContent = "Profil: " + roles[profile.role] + ", " + diets[profile.diet] + " ";
  await loadOffers();
}
 
// --- Start: Hier beginnt das Programm ---
$("date").value = new Date().toLocaleDateString("sv-SE"); // heute als JJJJ-MM-TT
$("date").onchange = loadOffers;   // neues Datum -> neu laden
$("canteen").onchange = loadOffers; // neue Mensa -> neu laden
$("search").oninput = render;      // beim Tippen Liste neu zeichnen
 
// Wenn die Fragen abgeschickt werden: Antworten lesen, speichern, Hauptseite zeigen
$("onboardForm").onsubmit = async e => {
  e.preventDefault();
  profile = {
    diet: document.querySelector('input[name="diet"]:checked').value,
    role: document.querySelector('input[name="role"]:checked').value,
    allergens: [...$("allergenList").querySelectorAll("input:checked")].map(box => box.value)
  };
  store.set("profile", JSON.stringify(profile)); // im Browser merken
  filters.clear();
  profile.allergens.forEach(id => filters.set(id, 2)); // 2 = "ohne" (Allergene ausblenden)
  saveFilters();
  await showApp();
};
$("editProfile").onclick = showOnboarding; // "Profil ändern" öffnet die Fragen erneut
 
// Wenn eine neue API-Adresse abgeschickt wird
$("form").onsubmit = e => {
  e.preventDefault(); // Seite nicht neu laden
  api = $("url").value.replace(/\/+$/, ""); // Schrägstrich am Ende entfernen
  store.set("apiBase", api);
  init();
};
 
api = $("url").value = store.get("apiBase") || DEFAULT_API;
init();
 