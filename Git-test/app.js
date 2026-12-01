const seedOrders = [
  { id: "CMD-0248", customer: "Camille Dupont", item: "Le Mixx Burger", quantity: 2, time: "12:42", amount: 33, status: "En préparation", type: "Sur place" },
  { id: "CMD-0247", customer: "Thomas Bernard", item: "Pâtes crémeuses", quantity: 1, time: "12:36", amount: 14, status: "Prête", type: "À emporter" },
  { id: "CMD-0246", customer: "Léa Moreau", item: "Salade du jardin", quantity: 2, time: "12:28", amount: 23, status: "Terminée", type: "Sur place" },
  { id: "CMD-0245", customer: "Hugo Petit", item: "Le Mixx Burger", quantity: 1, time: "12:19", amount: 16.5, status: "En préparation", type: "Livraison" },
  { id: "CMD-0244", customer: "Emma Laurent", item: "Fondant au chocolat", quantity: 2, time: "12:05", amount: 16, status: "Terminée", type: "Sur place" },
  { id: "CMD-0243", customer: "Lucas Robert", item: "Pâtes crémeuses", quantity: 2, time: "11:54", amount: 28, status: "Prête", type: "À emporter" },
];
const dishes = loadSaved("mixx-delice-dishes", [
  { name: "Le Mixx Burger", category: "Burgers", description: "Bœuf français, cheddar affiné, sauce maison.", price: 16.5, emoji: "🍔", tone: "dish-orange", available: true },
  { name: "Pâtes crémeuses", category: "Plats", description: "Pâtes fraîches, parmesan, crème aux herbes.", price: 14, emoji: "🍝", tone: "dish-yellow", available: true },
  { name: "Salade du jardin", category: "Entrées", description: "Légumes de saison, graines et vinaigrette maison.", price: 11.5, emoji: "🥗", tone: "dish-green", available: true },
  { name: "Fondant au chocolat", category: "Desserts", description: "Cœur coulant, chocolat noir et crème vanillée.", price: 8, emoji: "🍰", tone: "dish-pink", available: true },
]);
const stockItems = [
  { name: "Bœuf haché", category: "Viandes", quantity: "2,4 kg", minimum: "3 kg", low: true },
  { name: "Cheddar affiné", category: "Produits laitiers", quantity: "4,2 kg", minimum: "2 kg", low: false },
  { name: "Pâtes fraîches", category: "Épicerie", quantity: "1,2 kg", minimum: "2 kg", low: true },
  { name: "Salade & jeunes pousses", category: "Légumes", quantity: "0,8 kg", minimum: "1,5 kg", low: true },
  { name: "Chocolat noir", category: "Épicerie", quantity: "3,5 kg", minimum: "1 kg", low: false },
  { name: "Crème fraîche", category: "Produits laitiers", quantity: "5 L", minimum: "2 L", low: false },
];
const seedBookings = [
  { customer: "Marie Lefèvre", date: "Aujourd’hui", time: "12:30", guests: 2, contact: "06 12 34 56 78", status: "Confirmée" },
  { customer: "Paul Garnier", date: "Aujourd’hui", time: "13:00", guests: 4, contact: "06 23 45 67 89", status: "Confirmée" },
  { customer: "Julie Morel", date: "Aujourd’hui", time: "19:30", guests: 2, contact: "06 34 56 78 90", status: "Confirmée" },
  { customer: "Antoine Roux", date: "Aujourd’hui", time: "20:00", guests: 6, contact: "06 45 67 89 01", status: "À confirmer" },
];

const storageKey = "mixx-delice-orders";
const bookingStorageKey = "mixx-delice-bookings";
let orders = loadSaved(storageKey, seedOrders);
let bookings = loadSaved(bookingStorageKey, seedBookings);
let toastTimeout;

function loadSaved(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    if (!saved) return fallback.map(item => ({ ...item }));
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : fallback.map(item => ({ ...item }));
  } catch (error) {
    console.error(`Impossible de charger les données ${key}.`, error);
    return fallback.map(item => ({ ...item }));
  }
}

function persist(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Impossible d’enregistrer les données ${key}.`, error);
    showToast("La sauvegarde locale a échoué. Vérifiez l’espace disponible dans votre navigateur.");
  }
}

function formatCurrency(value) {
  return new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(value);
}

function statusClass(status) {
  return {
    "En préparation": "status-preparation",
    Prête: "status-ready",
    Terminée: "status-completed",
    Confirmée: "status-confirmed",
    "À confirmer": "status-reserved",
    Annulée: "status-cancelled",
  }[status] || "status-preparation";
}

function orderRow(order) {
  return `<tr>
    <td><span class="order-number">#${escapeHtml(order.id)}</span></td>
    <td><strong>${escapeHtml(order.customer)}</strong><br><span class="muted-cell">${escapeHtml(order.type || "Sur place")}</span></td>
    <td>${escapeHtml(String(order.quantity || 1))} × ${escapeHtml(order.item)}</td>
    <td>${escapeHtml(order.time)}</td>
    <td><strong>${formatCurrency(Number(order.amount) || 0)}</strong></td>
    <td><span class="status-pill ${statusClass(order.status)}">${escapeHtml(order.status)}</span></td>
    <td><button class="row-action" data-order-id="${escapeHtml(order.id)}" aria-label="Mettre à jour ${escapeHtml(order.id)}">${nextStatusAction(order.status)}</button></td>
  </tr>`;
}

function nextStatusAction(status) {
  if (status === "En préparation") return "Marquer prête";
  if (status === "Prête") return "Terminer";
  if (status === "Terminée") return "Terminée";
  return "Mettre à jour";
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);
}

function renderOrders(query = "") {
  const search = query.trim().toLocaleLowerCase("fr");
  const filter = document.getElementById("order-filter")?.value || "all";
  const matching = orders.filter(order => {
    const matchesSearch = `${order.id} ${order.customer} ${order.item} ${order.status} ${order.type}`.toLocaleLowerCase("fr").includes(search);
    return matchesSearch && (filter === "all" || order.status === filter);
  });
  document.getElementById("recent-orders-body").innerHTML = orders.slice(0, 5).map(orderRow).join("");
  document.getElementById("all-orders-body").innerHTML = matching.map(orderRow).join("");
  document.getElementById("orders-empty").classList.toggle("hidden", matching.length > 0);
  document.getElementById("order-count").textContent = String(orders.filter(order => order.status !== "Terminée").length);
  const revenue = orders.reduce((sum, order) => sum + (Number(order.amount) || 0), 0);
  document.getElementById("metric-revenue").textContent = formatCurrency(revenue);
  document.getElementById("metric-orders").textContent = String(orders.length);
}

function renderDishes(query = "") {
  const search = query.trim().toLocaleLowerCase("fr");
  document.getElementById("dish-count").textContent = `${dishes.length} plat${dishes.length === 1 ? "" : "s"}`;
  document.getElementById("dish-grid").innerHTML = dishes
    .filter(dish => `${dish.name} ${dish.category} ${dish.description}`.toLocaleLowerCase("fr").includes(search))
    .map((dish, index) => `<article class="dish-card">
      <div class="dish-picture ${dish.tone}" aria-hidden="true">${dish.emoji}</div>
      <div class="dish-details"><h4>${escapeHtml(dish.name)}</h4><p>${escapeHtml(dish.description)}</p>
        <div class="dish-bottom"><strong>${formatCurrency(dish.price)}</strong><span class="availability ${dish.available ? "" : "unavailable"}">${dish.available ? "Disponible" : "Indisponible"}</span></div>
        <button class="availability-toggle" data-dish-index="${index}">${dish.available ? "Rendre indisponible" : "Rendre disponible"}</button>
      </div>
    </article>`).join("");
}

function renderStock(query = "") {
  const search = query.trim().toLocaleLowerCase("fr");
  const items = stockItems.filter(item => `${item.name} ${item.category}`.toLocaleLowerCase("fr").includes(search));
  document.getElementById("stock-body").innerHTML = items.map((item, index) => `<tr>
    <td><strong>${escapeHtml(item.name)}</strong></td><td>${escapeHtml(item.category)}</td>
    <td><span class="stock-quantity ${item.low ? "low" : ""}">${escapeHtml(item.quantity)}</span></td>
    <td>${escapeHtml(item.minimum)}</td>
    <td><span class="stock-status ${item.low ? "stock-low" : "stock-available"}">${item.low ? "Stock faible" : "En stock"}</span></td>
    <td>${item.low ? `<button class="stock-update" data-stock-index="${stockItems.indexOf(item)}">Réapprovisionner</button>` : ""}</td>
  </tr>`).join("");
  document.getElementById("low-stock-count").textContent = String(stockItems.filter(item => item.low).length);
}

function renderBookings(query = "") {
  const search = query.trim().toLocaleLowerCase("fr");
  document.getElementById("bookings-body").innerHTML = bookings
    .filter(booking => `${booking.customer} ${booking.contact} ${booking.time}`.toLocaleLowerCase("fr").includes(search))
    .map(booking => `<tr><td><strong>${escapeHtml(booking.customer)}</strong></td><td>${escapeHtml(booking.date)}</td><td>${escapeHtml(booking.time)}</td><td>${escapeHtml(String(booking.guests))} personnes</td><td>${escapeHtml(booking.contact)}</td><td><span class="status-pill ${statusClass(booking.status)}">${escapeHtml(booking.status)}</span></td></tr>`).join("");
}

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => toast.classList.remove("show"), 2800);
}

function switchPage(page) {
  const labels = {
    dashboard: ["Vue d’ensemble", "Voici ce qui se passe dans votre restaurant aujourd’hui."],
    orders: ["Commandes", "Retrouvez et suivez toutes vos commandes."],
    menu: ["Carte & menus", "Une belle carte, des plats généreux. Gérez vos spécialités."],
    stock: ["Stock & ingrédients", "Gardez un œil sur les ingrédients de votre cuisine."],
    bookings: ["Réservations", "Vos clients ont hâte de passer à table."],
    reports: ["Rapports", "Les chiffres clés de votre restaurant."],
    settings: ["Paramètres", "Personnalisez votre espace de gestion."],
  };
  if (!labels[page]) return;
  document.querySelectorAll(".page-view").forEach(view => view.classList.remove("active"));
  document.getElementById(`view-${page}`).classList.add("active");
  document.querySelectorAll(".nav-link").forEach(link => link.classList.toggle("active", link.dataset.page === page));
  document.getElementById("breadcrumb-current").textContent = labels[page][0];
  document.getElementById("page-title").textContent = labels[page][0];
  document.getElementById("page-subtitle").textContent = labels[page][1];
  document.getElementById("primary-action").classList.toggle("hidden", !["dashboard", "orders"].includes(page));
  document.getElementById("global-search").value = "";
  document.getElementById("sidebar").classList.remove("open");
  renderOrders();
  renderDishes();
  renderStock();
  renderBookings();
}

function openOrderModal() {
  document.getElementById("modal-backdrop").hidden = false;
  document.querySelector('#order-form [name="customer"]').focus();
}

function closeOrderModal() {
  document.getElementById("modal-backdrop").hidden = true;
  document.getElementById("order-form").reset();
}

function openEntryModal(kind) {
  const form = document.getElementById("entry-form");
  const title = document.getElementById("entry-modal-title");
  if (kind === "dish") {
    title.textContent = "Ajouter un plat";
    form.innerHTML = `
      <label>Nom du plat<input name="name" type="text" placeholder="Ex. Poulet rôti maison" maxlength="60" required></label>
      <label>Description<input name="description" type="text" placeholder="Décrivez les ingrédients du plat" maxlength="120" required></label>
      <div class="form-row">
        <label>Catégorie<select name="category"><option>Plats</option><option>Entrées</option><option>Desserts</option><option>Burgers</option><option>Boissons</option></select></label>
        <label>Prix (€)<input name="price" type="number" min="0.01" max="99999" step="0.01" placeholder="15,00" required></label>
      </div>
      <button class="button button-primary modal-submit" type="submit">Ajouter à la carte <span>→</span></button>`;
  } else {
    title.textContent = "Nouvelle réservation";
    form.innerHTML = `
      <label>Nom du client<input name="customer" type="text" placeholder="Ex. Camille Dupont" maxlength="60" required></label>
      <div class="form-row">
        <label>Heure<input name="time" type="time" value="20:30" required></label>
        <label>Nombre de personnes<input name="guests" type="number" min="1" max="30" value="2" required></label>
      </div>
      <label>Téléphone<input name="contact" type="tel" placeholder="06 12 34 56 78" maxlength="30" required></label>
      <button class="button button-primary modal-submit" type="submit">Ajouter la réservation <span>→</span></button>`;
  }
  document.getElementById("entry-modal-backdrop").hidden = false;
  form.querySelector("input").focus();
}

function closeEntryModal() {
  document.getElementById("entry-modal-backdrop").hidden = true;
  document.getElementById("entry-form").reset();
}

document.querySelectorAll(".nav-link").forEach(link => {
  link.addEventListener("click", () => switchPage(link.dataset.page));
});
document.querySelectorAll("[data-navigate]").forEach(button => {
  button.addEventListener("click", () => switchPage(button.dataset.navigate));
});
document.getElementById("primary-action").addEventListener("click", openOrderModal);
document.getElementById("mobile-menu").addEventListener("click", () => document.getElementById("sidebar").classList.toggle("open"));
document.getElementById("modal-close").addEventListener("click", closeOrderModal);
document.getElementById("entry-modal-close").addEventListener("click", closeEntryModal);
document.getElementById("modal-backdrop").addEventListener("click", event => {
  if (event.target.id === "modal-backdrop") closeOrderModal();
});
document.getElementById("entry-modal-backdrop").addEventListener("click", event => {
  if (event.target.id === "entry-modal-backdrop") closeEntryModal();
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    closeOrderModal();
    closeEntryModal();
  }
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    document.getElementById("global-search").focus();
  }
});

document.getElementById("order-form").addEventListener("submit", event => {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const now = new Date();
  const nextId = 249 + orders.length - seedOrders.length;
  const newOrder = {
    id: `CMD-${String(nextId).padStart(4, "0")}`,
    customer: String(form.get("customer")).trim(),
    item: String(form.get("item")),
    quantity: 1,
    time: now.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }),
    amount: Number(form.get("amount")),
    status: "En préparation",
    type: String(form.get("type")),
  };
  orders.unshift(newOrder);
  persist(storageKey, orders);
  renderOrders(document.getElementById("global-search").value);
  closeOrderModal();
  showToast(`La commande #${newOrder.id} a bien été créée.`);
});

document.addEventListener("click", event => {
  const orderButton = event.target.closest("[data-order-id]");
  if (orderButton) {
    const order = orders.find(item => item.id === orderButton.dataset.orderId);
    if (!order) return;
    if (order.status === "En préparation") order.status = "Prête";
    else if (order.status === "Prête") order.status = "Terminée";
    persist(storageKey, orders);
    renderOrders(document.getElementById("global-search").value);
    showToast(`La commande #${order.id} est maintenant « ${order.status} ».`);
  }
  const dishButton = event.target.closest("[data-dish-index]");
  if (dishButton) {
    const dish = dishes[Number(dishButton.dataset.dishIndex)];
    dish.available = !dish.available;
    persist("mixx-delice-dishes", dishes);
    renderDishes(document.getElementById("global-search").value);
    showToast(`${dish.name} est maintenant ${dish.available ? "disponible" : "indisponible"}.`);
  }
  const stockButton = event.target.closest("[data-stock-index]");
  if (stockButton) {
    const item = stockItems[Number(stockButton.dataset.stockIndex)];
    item.low = false;
    const amount = Number.parseFloat(item.quantity.replace(",", ".")) || 1;
    item.quantity = `${(amount * 2).toLocaleString("fr-FR")} ${item.quantity.split(" ").slice(1).join(" ")}`;
    renderStock(document.getElementById("global-search").value);
    showToast(`Le stock de ${item.name} a été mis à jour.`);
  }
});

document.getElementById("global-search").addEventListener("input", event => {
  const query = event.target.value;
  const page = document.querySelector(".page-view.active")?.id;
  if (page === "view-orders") renderOrders(query);
  if (page === "view-menu") renderDishes(query);
  if (page === "view-stock") renderStock(query);
  if (page === "view-bookings") renderBookings(query);
});
document.getElementById("order-filter").addEventListener("change", () => renderOrders(document.getElementById("global-search").value));
document.getElementById("chart-range").addEventListener("change", event => {
  const totals = { 7: "8 492,30 €", 30: "34 760,80 €", 90: "96 214,50 €" };
  document.getElementById("chart-total").textContent = totals[event.target.value];
  showToast(`Période du rapport : ${event.target.options[event.target.selectedIndex].text}.`);
});
document.getElementById("inventory-action").addEventListener("click", event => {
  event.currentTarget.textContent = "✓ Inventaire vérifié";
  showToast("Votre inventaire a été marqué comme vérifié.");
});
document.getElementById("add-dish").addEventListener("click", () => openEntryModal("dish"));
document.getElementById("add-booking").addEventListener("click", () => openEntryModal("booking"));
document.getElementById("entry-form").addEventListener("submit", event => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  if (document.getElementById("entry-modal-title").textContent === "Ajouter un plat") {
    const newDish = {
      name: String(data.get("name")).trim(),
      description: String(data.get("description")).trim(),
      category: String(data.get("category")),
      price: Number(data.get("price")),
      emoji: "🍽️",
      tone: "dish-green",
      available: true,
    };
    dishes.push(newDish);
    persist("mixx-delice-dishes", dishes);
    renderDishes();
    closeEntryModal();
    showToast(`${newDish.name} a été ajouté à votre carte.`);
    return;
  }
  const newBooking = {
    customer: String(data.get("customer")).trim(),
    date: "Aujourd’hui",
    time: String(data.get("time")),
    guests: Number(data.get("guests")),
    contact: String(data.get("contact")).trim(),
    status: "Confirmée",
  };
  bookings.unshift(newBooking);
  persist(bookingStorageKey, bookings);
  renderBookings();
  closeEntryModal();
  showToast(`La réservation de ${newBooking.customer} a bien été ajoutée.`);
});
document.getElementById("settings-form").addEventListener("submit", event => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const restaurantName = String(data.get("restaurant")).trim();
  document.querySelector(".restaurant-info strong").textContent = restaurantName;
  document.querySelector(".brand-name strong").textContent = restaurantName.replace(/^MIXX\s*/i, "");
  document.querySelector(".profile-info strong").textContent = String(data.get("manager")).trim();
  document.querySelector('a[href="mailto:bonjour@mixxdelice.fr"]').href = `mailto:${encodeURIComponent(String(data.get("email")).trim())}`;
  document.getElementById("settings-message").textContent = "Modifications enregistrées.";
  showToast("Les paramètres du restaurant ont été mis à jour.");
});

const today = new Date();
document.getElementById("today-label").textContent = today.toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" });
document.getElementById("year").textContent = String(today.getFullYear());
document.getElementById("greeting").textContent = `${today.getHours() < 12 ? "BONJOUR" : "BONSOIR"}, SOPHIE ✳`;
renderOrders();
renderDishes();
renderStock();
renderBookings();
