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

// Kleiner Speicher im Browser. try/catch fängt Fehler ab, falls Speichern verboten ist.
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch {} }
};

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
    // Zuletzt gewählte Mensa wieder auswählen
    const saved = store.get("canteen");
    if ([...$("canteen").options].some(o => o.value === saved)) $("canteen").value = saved;
    await loadOffers();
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

  // 1. Filterknöpfe bauen
  const chips = markings
    .filter(m => used.has(m.id) || filters.has(m.id))
    .map(m => {
      const b = document.createElement("button");
      const state = filters.get(m.id) || 0;
      b.textContent = translated(m);
      b.dataset.s = state; // bestimmt das Aussehen (siehe style.css)
      b.title = ["Kein Filter", "Nur mit", "Ohne"][state];
      // Beim Klick: aus -> nur mit -> ohne -> aus
      b.onclick = () => {
        if (state === 2) filters.delete(m.id);
        else filters.set(m.id, state + 1);
        render();
      };
      return b;
    });
  $("chips").replaceChildren(...chips);

  // 2. Gerichte aussuchen, die zur Suche und zu allen Filtern passen
  const q = $("search").value.toLowerCase(); // Groß-/Kleinschreibung egal
  const hits = offers.filter(o =>
    (translated(o.food) || o.alias || "").toLowerCase().includes(q) &&
    [...filters].every(([id, s]) => ids(o).includes(id) === (s === 1)));

  // 3. Für jedes Gericht einen Listeneintrag bauen
  const items = hits.map(o => {
    const li = document.createElement("li");
    const left = document.createElement("div");
    const info = document.createElement("small");
    info.textContent = markings.filter(m => ids(o).includes(m.id)).map(translated).join(", ");
    left.append(translated(o.food) || o.alias || "Ohne Namen", info);
    const price = document.createElement("strong");
    if (o.price_student != null) // Preis nur zeigen, wenn es einen gibt
      price.textContent = Number(o.price_student).toLocaleString("de-DE", { style: "currency", currency: "EUR" });
    li.append(left, price);
    return li;
  });
  $("list").replaceChildren(...items);
  if (offers.length && !hits.length) $("list").textContent = "Kein Gericht passt. Ändere Suche oder Filter.";
}

// --- Start: Hier beginnt das Programm ---
$("date").value = new Date().toLocaleDateString("sv-SE"); // heute als JJJJ-MM-TT
$("date").onchange = loadOffers;   // neues Datum -> neu laden
$("canteen").onchange = loadOffers; // neue Mensa -> neu laden
$("search").oninput = render;      // beim Tippen Liste neu zeichnen

// Wenn eine neue API-Adresse abgeschickt wird
$("form").onsubmit = e => {
  e.preventDefault(); // Seite nicht neu laden
  api = $("url").value.replace(/\/+$/, ""); // Schrägstrich am Ende entfernen
  store.set("apiBase", api);
  init();
};

api = $("url").value = store.get("apiBase") || DEFAULT_API;
init();