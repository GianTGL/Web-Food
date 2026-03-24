const PROFILE_STORAGE_KEY = "biteDashProfiles";
const ORDER_STORAGE_KEY = "biteDashOrderCounter";
const DELIVERY_FEE = 50;
const currentUserEmail = localStorage.getItem("loggedInUserEmail");
const currentUsername = localStorage.getItem("loggedInUser");
const CART_STORAGE_KEY = `biteDashCart:${currentUserEmail || currentUsername || "guest"}`;

if (!currentUserEmail && !currentUsername) window.location.href = "login.html";

const $ = (selector) => document.querySelector(selector);
const panels = ["#cartPanel", "#profilePanel", "#receiptPanel"].map($);
const text = {
  cartCount: $("#cartCount"),
  cartItems: $("#cartItems"),
  subtotal: $("#subtotalValue"),
  delivery: $("#deliveryValue"),
  total: $("#totalValue"),
  profileMessage: $("#profileMessage"),
  receiptOrderNumber: $("#receiptOrderNumber"),
  receiptDate: $("#receiptDate"),
  receiptName: $("#receiptName"),
  receiptEmail: $("#receiptEmail"),
  receiptAddress: $("#receiptAddress"),
  receiptPhone: $("#receiptPhone"),
  receiptPayment: $("#receiptPayment"),
  receiptItems: $("#receiptItems"),
  receiptSubtotal: $("#receiptSubtotal"),
  receiptDelivery: $("#receiptDelivery"),
  receiptTotal: $("#receiptTotal")
};
const form = {
  fullName: $("#fullName"),
  email: $("#emailAddress"),
  address: $("#deliveryAddress"),
  phone: $("#phoneNumber")
};
const overlay = $("#panelOverlay");
const settingsMenu = $("#settingsMenu");
let selectedPayment = "GCash";
let cart = JSON.parse(localStorage.getItem(CART_STORAGE_KEY)) || [];

renderMenu();
renderCart();
loadProfile();

function renderMenu() {
  $("#menuSections").innerHTML = menuData.map(({ title, subtitle, items }) => `
    <section>
      <div class="section-head">
        <h2>${title}</h2>
        <p>${subtitle}</p>
      </div>
      <div class="grid">
        ${items.map(([name, price, image]) => `
          <article class="card">
            <img src="${image}" alt="${name}">
            <h3>${name}</h3>
            <p class="price">${formatCurrency(price)}</p>
            <button class="add-cart-btn" type="button" onclick="addToCart('${name}', ${price}, '${image}')">Add to Cart</button>
          </article>
        `).join("")}
      </div>
    </section>
  `).join("");
}

function formatCurrency(value) {
  return `P ${value.toFixed(2)}`;
}

function toggleSettings() {
  settingsMenu.classList.toggle("show");
}

function openPanel(panel) {
  panels.forEach((item) => item.classList.toggle("open", item === panel));
  overlay.classList.add("show");
  settingsMenu.classList.remove("show");
}

function openCartPanel() {
  openPanel($("#cartPanel"));
}

function openProfilePanel() {
  loadProfile();
  openPanel($("#profilePanel"));
}

function closePanels() {
  panels.forEach((panel) => panel.classList.remove("open"));
  overlay.classList.remove("show");
  settingsMenu.classList.remove("show");
}

function addToCart(name, price, image) {
  const item = cart.find((entry) => entry.name === name);
  item ? item.quantity++ : cart.push({ name, price, image, quantity: 1 });
  saveCart();
  openCartPanel();
}

function updateQuantity(name, change) {
  cart = cart.map((item) => item.name === name ? { ...item, quantity: item.quantity + change } : item)
    .filter((item) => item.quantity > 0);
  saveCart();
}

function saveCart() {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  renderCart();
}

function getTotals() {
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const delivery = subtotal ? DELIVERY_FEE : 0;
  return { subtotal, delivery, total: subtotal + delivery };
}

function renderCart() {
  const totals = getTotals();
  text.cartCount.textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
  text.subtotal.textContent = formatCurrency(totals.subtotal);
  text.delivery.textContent = formatCurrency(totals.delivery);
  text.total.textContent = formatCurrency(totals.total);

  text.cartItems.innerHTML = cart.length ? cart.map((item) => `
    <article class="cart-item">
      <img src="${item.image}" alt="${item.name}">
      <div class="cart-copy">
        <h3>${item.name}</h3>
        <p>${formatCurrency(item.price)}</p>
      </div>
      <div class="cart-controls">
        <button type="button" onclick="updateQuantity('${item.name}', -1)">-</button>
        <span>${item.quantity}</span>
        <button type="button" onclick="updateQuantity('${item.name}', 1)">+</button>
      </div>
    </article>
  `).join("") : '<div class="empty-cart">Your cart is empty. Add a burger to get started.</div>';
}

function proceedToCheckout() {
  if (!cart.length) {
    alert("Your cart is empty.");
    return;
  }
  openProfilePanel();
  text.profileMessage.textContent = "Complete your details before placing the order.";
}

function getProfileKey() {
  return currentUserEmail || currentUsername;
}

function loadProfile() {
  const profiles = JSON.parse(localStorage.getItem(PROFILE_STORAGE_KEY)) || {};
  const users = JSON.parse(localStorage.getItem("users")) || [];
  const account = users.find((user) => user.email === currentUserEmail || user.username === currentUsername) || {};
  const profile = profiles[getProfileKey()] || {};

  form.fullName.value = profile.fullName || account.username || currentUsername || "";
  form.email.value = profile.email || account.email || currentUserEmail || "";
  form.address.value = profile.address || "";
  form.phone.value = profile.phone || "";
  selectPayment(profile.payment || "GCash");
  text.profileMessage.textContent = "";
}

function saveProfile() {
  const profile = {
    fullName: form.fullName.value.trim(),
    email: form.email.value.trim(),
    address: form.address.value.trim(),
    phone: form.phone.value.trim(),
    payment: selectedPayment
  };

  if (Object.values(profile).some((value) => !value)) {
    text.profileMessage.textContent = "Please complete all personal details.";
    return false;
  }

  const profiles = JSON.parse(localStorage.getItem(PROFILE_STORAGE_KEY)) || {};
  profiles[getProfileKey()] = profile;
  localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profiles));
  text.profileMessage.textContent = "Details saved successfully.";
  return true;
}

function addAddressLine() {
  form.address.value += form.address.value ? "\n" : "";
  form.address.focus();
  text.profileMessage.textContent = "You can add another line to your delivery address now.";
}

function selectPayment(method) {
  selectedPayment = method;
  document.querySelectorAll(".payment-option").forEach((button) => {
    button.classList.toggle("active", button.textContent === method);
  });
}

function getNextOrderNumber() {
  const next = Number(localStorage.getItem(ORDER_STORAGE_KEY) || 1000) + 1;
  localStorage.setItem(ORDER_STORAGE_KEY, next);
  return `BD-${String(next).padStart(6, "0")}`;
}

function continueToReceipt() {
  if (!cart.length) {
    text.profileMessage.textContent = "Your cart is empty.";
    return;
  }

  if (!saveProfile()) return;

  const totals = getTotals();
  text.receiptOrderNumber.textContent = getNextOrderNumber();
  text.receiptDate.textContent = new Date().toLocaleString("en-PH", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit"
  });
  text.receiptName.textContent = form.fullName.value.trim();
  text.receiptEmail.textContent = form.email.value.trim();
  text.receiptAddress.textContent = form.address.value.trim();
  text.receiptPhone.textContent = form.phone.value.trim();
  text.receiptPayment.textContent = selectedPayment;
  text.receiptSubtotal.textContent = formatCurrency(totals.subtotal);
  text.receiptDelivery.textContent = formatCurrency(totals.delivery);
  text.receiptTotal.textContent = formatCurrency(totals.total);
  text.receiptItems.innerHTML = cart.map((item) => `
    <div class="receipt-item">
      <span>${item.name}</span>
      <span>${item.quantity}</span>
      <strong>${formatCurrency(item.price * item.quantity)}</strong>
    </div>
  `).join("");
  text.profileMessage.textContent = "";
  openPanel($("#receiptPanel"));
}

function closeReceipt() {
  cart = [];
  saveCart();
  closePanels();
}

function logout() {
  ["loggedIn", "loggedInUser", "loggedInUserEmail"].forEach((key) => localStorage.removeItem(key));
  sessionStorage.clear();
  closePanels();
  window.location.replace("login.html");
}

document.addEventListener("click", (event) => {
  if (!$(".settings").contains(event.target)) settingsMenu.classList.remove("show");
});
