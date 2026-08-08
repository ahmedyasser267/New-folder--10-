const WA_NUMBER = "201201975234";

const PRODUCTS = [
  { id: "zabadi-sagheer", name: "زبادي صغير", price: 5.5, img: "products/zabadi-sagheer.jpg", cat: "dairy" },
  { id: "zabadi-kabeer", name: "زبادي كبير", price: 6.5, img: "products/zabadi-kabeer.jpg", cat: "dairy" },
  { id: "zabadi-shafaf", name: "زبادي شفاف", price: 6.5, img: "products/zabadi-shafaf.jpg", cat: "dairy" },
  { id: "roz-bel-laban", name: "رز بلبن", price: 10, img: "products/roz-bel-laban.jpg", cat: "dairy" },
  { id: "rayeb", name: "رايب", price: 10, img: "products/rayeb.jpg", cat: "dairy" },
  { id: "qareesh", name: "قريش", price: 80, img: "products/qareesh.jpg", cat: "dairy" },
  { id: "kreema", name: "كريمة", price: 150, img: "products/kreema.jpg", cat: "dairy" },
  { id: "mini-fetshe", name: "ميني فتشة", price: 13, img: "products/mini-fetshe.jpg", cat: "dessert" },
  { id: "cupcake", name: "كاب كيك", price: 15, img: "products/cupcake.jpg", cat: "dessert" },
  { id: "despacito", name: "ديسباسيتو", price: 20, img: "products/despacito.jpg", cat: "dessert" },
  { id: "cheesecake-chocolate", name: "تشيز كيك شوكولاتة", price: null, img: "products/cheesecake-chocolate.jpg", cat: "dessert" },
  { id: "cheesecake-strawberry", name: "تشيز كيك فراولة", price: null, img: "products/cheesecake-strawberry.jpg", cat: "dessert" },
  { id: "banoffee", name: "بانوفي", price: null, img: "products/banoffee.jpg", cat: "dessert" },
  { id: "mousse-chocolate", name: "موس شوكولاتة", price: null, img: "products/mousse-chocolate.jpg", cat: "dessert" },
];

const cart = new Map();
let activeProduct = null;

const dairyGrid = document.getElementById("dairyGrid");
const dessertGrid = document.getElementById("dessertGrid");
const cartCount = document.getElementById("cartCount");
const cartList = document.getElementById("cartList");
const emptyCart = document.getElementById("emptyCart");
const cartTotal = document.getElementById("cartTotal");
const orderForm = document.getElementById("orderForm");
const quickModal = document.getElementById("quickModal");
const quickImg = document.getElementById("quickImg");
const quickTitle = document.getElementById("quickTitle");
const quickPrice = document.getElementById("quickPrice");
const quickQty = document.getElementById("quickQty");
const header = document.querySelector(".site-header");
const nav = document.getElementById("nav");
const toggle = document.getElementById("navToggle");
const year = document.getElementById("year");

if (year) year.textContent = String(new Date().getFullYear());

function formatPrice(price) {
  if (price == null) return "اسأل عن السعر";
  const text = Number.isInteger(price) ? String(price) : price.toFixed(2);
  return `${text} جنيه`;
}

function renderProducts() {
  const makeCard = (p) => {
    const li = document.createElement("li");
    li.className = "product" + (p.price == null ? " soft" : "");
    li.innerHTML = `
      <figure class="product-media">
        <img src="${p.img}" alt="${p.name}" loading="lazy" width="480" height="480" />
      </figure>
      <div class="product-body">
        <h3>${p.name}</h3>
        <span class="price">${formatPrice(p.price)}</span>
        <button type="button" class="order-link" data-id="${p.id}">اطلب</button>
      </div>
    `;
    return li;
  };

  PRODUCTS.filter((p) => p.cat === "dairy").forEach((p) => dairyGrid.appendChild(makeCard(p)));
  PRODUCTS.filter((p) => p.cat === "dessert").forEach((p) => dessertGrid.appendChild(makeCard(p)));
}

function getProduct(id) {
  return PRODUCTS.find((p) => p.id === id);
}

function openModal(product) {
  activeProduct = product;
  quickImg.src = product.img;
  quickImg.alt = product.name;
  quickTitle.textContent = product.name;
  quickPrice.textContent = formatPrice(product.price);
  quickQty.value = "1";
  quickModal.hidden = false;
  document.body.classList.add("modal-open");
}

function closeModal() {
  quickModal.hidden = true;
  document.body.classList.remove("modal-open");
  activeProduct = null;
}

function addToCart(product, qty) {
  const amount = Math.max(1, Number(qty) || 1);
  const existing = cart.get(product.id);
  if (existing) {
    existing.qty += amount;
  } else {
    cart.set(product.id, { product, qty: amount });
  }
  renderCart();
}

function renderCart() {
  cartList.innerHTML = "";
  let total = 0;
  let known = true;
  let count = 0;

  cart.forEach(({ product, qty }) => {
    count += qty;
    const li = document.createElement("li");
    const line = product.price == null ? null : product.price * qty;
    if (line == null) known = false;
    else total += line;

    li.innerHTML = `
      <img src="${product.img}" alt="" width="48" height="48" />
      <div class="cart-item-info">
        <strong>${product.name}</strong>
        <span>${formatPrice(product.price)} × ${qty}</span>
      </div>
      <div class="cart-item-actions">
        <button type="button" data-dec="${product.id}" aria-label="تقليل">−</button>
        <button type="button" data-inc="${product.id}" aria-label="زيادة">+</button>
        <button type="button" data-remove="${product.id}" aria-label="حذف">حذف</button>
      </div>
    `;
    cartList.appendChild(li);
  });

  cartCount.textContent = String(count);
  emptyCart.hidden = count > 0;
  cartTotal.hidden = count === 0;
  cartTotal.textContent = known
    ? `الإجمالي التقريبي: ${total.toFixed(2)} جنيه`
    : "الإجمالي: يتأكد عند التواصل (في منتجات بسعر حسب الطلب)";
}

function buildWhatsAppMessage(formData, items) {
  const lines = [
    "طلب جديد من موقع معمل الياسمين",
    "-------------------------",
    `الاسم: ${formData.name}`,
    `التليفون: ${formData.phone}`,
    `العنوان: ${formData.address}`,
    `الاستلام: ${formData.delivery}`,
  ];

  if (formData.time) lines.push(`الموعد: ${formData.time}`);
  lines.push("-------------------------", "المنتجات:");

  let total = 0;
  let known = true;
  items.forEach(({ product, qty }) => {
    const priceText = product.price == null ? "سعر حسب الطلب" : `${product.price} جنيه`;
    lines.push(`• ${product.name} × ${qty} (${priceText})`);
    if (product.price == null) known = false;
    else total += product.price * qty;
  });

  lines.push("-------------------------");
  if (known) lines.push(`الإجمالي: ${total.toFixed(2)} جنيه`);
  else lines.push("الإجمالي: يتأكد معاكوا");
  if (formData.notes) {
    lines.push("-------------------------", `ملاحظات: ${formData.notes}`);
  }
  lines.push("-------------------------", "تم الإرسال من موقع الياسمين");

  return lines.join("\n");
}

function openWhatsApp(message) {
  const url = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(message)}`;
  window.open(url, "_blank", "noopener");
}

function sendCartOrder(formData) {
  if (cart.size === 0) {
    alert("اختار منتج واحد على الأقل قبل إرسال الطلب");
    return false;
  }
  const items = Array.from(cart.values());
  openWhatsApp(buildWhatsAppMessage(formData, items));
  return true;
}

/* Events */
document.addEventListener("click", (e) => {
  const orderBtn = e.target.closest("[data-id]");
  if (orderBtn) {
    const product = getProduct(orderBtn.dataset.id);
    if (product) openModal(product);
    return;
  }

  if (e.target.matches("[data-close]") || e.target.classList.contains("modal-backdrop")) {
    closeModal();
    return;
  }

  const inc = e.target.closest("[data-inc]");
  if (inc) {
    const item = cart.get(inc.dataset.inc);
    if (item) {
      item.qty += 1;
      renderCart();
    }
    return;
  }

  const dec = e.target.closest("[data-dec]");
  if (dec) {
    const item = cart.get(dec.dataset.dec);
    if (item) {
      item.qty -= 1;
      if (item.qty <= 0) cart.delete(dec.dataset.dec);
      renderCart();
    }
    return;
  }

  const remove = e.target.closest("[data-remove]");
  if (remove) {
    cart.delete(remove.dataset.remove);
    renderCart();
  }
});

document.getElementById("addToCartBtn").addEventListener("click", () => {
  if (!activeProduct) return;
  addToCart(activeProduct, quickQty.value);
  closeModal();
  document.getElementById("order").scrollIntoView({ behavior: "smooth" });
});

document.getElementById("orderNowBtn").addEventListener("click", () => {
  if (!activeProduct) return;
  addToCart(activeProduct, quickQty.value);
  closeModal();
  document.getElementById("order").scrollIntoView({ behavior: "smooth" });
  orderForm.querySelector('[name="name"]')?.focus();
});

document.getElementById("cartBtn").addEventListener("click", () => {
  document.getElementById("order").scrollIntoView({ behavior: "smooth" });
});

orderForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const data = new FormData(orderForm);
  const formData = {
    name: String(data.get("name") || "").trim(),
    phone: String(data.get("phone") || "").trim(),
    address: String(data.get("address") || "").trim(),
    delivery: String(data.get("delivery") || "توصيل"),
    time: String(data.get("time") || "").trim(),
    notes: String(data.get("notes") || "").trim(),
  };
  sendCartOrder(formData);
});

window.addEventListener(
  "scroll",
  () => header.classList.toggle("scrolled", window.scrollY > 20),
  { passive: true }
);
header.classList.toggle("scrolled", window.scrollY > 20);

if (toggle && nav) {
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
  });
  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    });
  });
}

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !quickModal.hidden) closeModal();
});

renderProducts();
renderCart();
