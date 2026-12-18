// Simple shopping cart for Home Coffee
const cart = new Map();
const money = (value) => `$${value.toFixed(2)}`;
const cartItems = document.getElementById("cart-items");
const totalNode = document.getElementById("cart-total");
const countNode = document.getElementById("cart-count");
const checkoutButton = document.getElementById("checkout-btn");

function renderCart() {
  if (!cartItems) return;
  const entries = [...cart.values()];
  const quantity = entries.reduce((sum, item) => sum + item.quantity, 0);
  const total = entries.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  countNode.textContent = `${quantity} item${quantity === 1 ? "" : "s"}`;
  totalNode.textContent = money(total);
  checkoutButton.disabled = entries.length === 0;
  if (!entries.length) {
    cartItems.innerHTML =
      '<p class="empty-cart">Your order is currently empty.</p>';
    return;
  }
  cartItems.innerHTML = entries
    .map(
      (item) => `
    <div class="cart-row">
      <div><span class="cart-row-name">${escapeHTML(item.name)}</span><small>${money(item.price)} each</small></div>
      <div class="quantity-control"><button type="button" data-action="minus" data-id="${item.id}" aria-label="Decrease quantity">−</button><span>${item.quantity}</span><button type="button" data-action="plus" data-id="${item.id}" aria-label="Increase quantity">+</button></div>
      <strong class="line-total">${money(item.price * item.quantity)}</strong>
      <button type="button" class="remove-item" data-action="remove" data-id="${item.id}">Remove</button>
    </div>`,
    )
    .join("");
}
function escapeHTML(text) {
  return String(text).replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        char
      ],
  );
}

document.querySelectorAll(".order-item").forEach((card, index) => {
  const button = card.querySelector(".add-to-cart");
  if (!button) return;
  const id = `item-${index}`;
  button.addEventListener("click", () => {
    const item = cart.get(id) || {
      id,
      name: card.dataset.name,
      price: Number(card.dataset.price),
      quantity: 0,
    };
    item.quantity += 1;
    cart.set(id, item);
    renderCart();
    document.getElementById("order-message").textContent =
      `${item.name} added to your order.`;
  });
});

cartItems?.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const { action, id } = button.dataset;
  const item = cart.get(id);
  if (!item) return;
  if (action === "plus") item.quantity += 1;
  if (action === "minus") item.quantity -= 1;
  if (action === "remove" || item.quantity <= 0) cart.delete(id);
  else cart.set(id, item);
  renderCart();
});

document.getElementById("clear-cart")?.addEventListener("click", () => {
  cart.clear();
  renderCart();
  document.getElementById("order-message").textContent = "";
});
checkoutButton?.addEventListener("click", () => {
  const summary = [...cart.values()]
    .map((item) => `${item.name} x${item.quantity}`)
    .join(", ");
  const total = [...cart.values()].reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  document.getElementById("order-message").textContent =
    `Order prepared: ${summary}. Total: ${money(total)}. Please contact the shop to confirm your order.`;
});
renderCart();
