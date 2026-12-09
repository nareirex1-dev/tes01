/* ========== CONFIG ========== */
/* P1 #11 — Semua konstanta global dipusatkan di sini.
   Ubah nilai di sini, perubahan otomatis berlaku di seluruh kode. */
const CONFIG = {
  waNumber: "6285388441135",
  currency: "USD",
  maxQty:   9999,
  cartKey:  "alra-cart-v4",
};

/* ========== PLACEHOLDER IMG (inline SVG) ========== */
/* P1 #14 — Data URI SVG dipakai sebagai fallback onerror pada semua <img>.
   Tidak butuh file eksternal, bekerja bahkan saat offline. */
const PLACEHOLDER_SRC =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300' viewBox='0 0 300 300'%3E%3Crect width='300' height='300' fill='%231a1a1a'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-size='14' fill='%23555'%3EImage not found%3C/text%3E%3C/svg%3E";

/* ========== PRODUCT DATA ========== */
/* Nilai spesifikasi adalah contoh wajar untuk kopi green bean —
   WAJIB disesuaikan dengan hasil lab / kontrak aktual sebelum dipublikasikan.
   P1 #12 — field harga dinormalisasi ke object price: { term, label, perMT, perKg, port }.
   Semua pembaca harga di kode menggunakan p.price.* — tidak ada lagi pricePerMT/basePrice/priceTerm/priceTermLabel. */
const products = [
  {
    id: 1,
    name: "GREEN BEAN ARABICA",
    specs: {
      variety:     "Gayo / Mandailing / Java / Kintamani",
      origin:      "Aceh / Sumatra / West Java / East Java",
      process:     "Full Wash / Semi Wash / Natural / Honey / Wet Hulled",
      grade:       "Grade 1",
      sizeScreen:  "Screen 16–18",
      moisture:    "Max 12%",
      defect:      "Max 10%",
      flavorNotes: "Fruity, chocolate, caramel, medium acidity, herbal, earthy, spicy, heavy body",
    },
    price: {
      term:  "FOB",
      label: "FOB (Free On Board)",
      perMT: 27000,
      perKg: 27,
      port:  "Belawan, Indonesia",
    },
    minOrder:     15,
    minOrderUnit: "MT",
    img: "image/green_bean_arabica.webp",
  },
  {
    id: 2,
    name: "GREEN BEAN ROBUSTA",
    specs: {
      variety:     "Lampung / Dampit",
      origin:      "Lampung / East Java",
      process:     "Full Wash / Semi Wash / Natural / Honey / Wet Hulled",
      grade:       "Grade 1",
      sizeScreen:  "Screen 15–18",
      moisture:    "Max 12%",
      defect:      "Max 10%",
      flavorNotes: "Dark chocolate, nutty, bold body",
    },
    price: {
      term:  "FOB",
      label: "FOB (Free On Board)",
      perMT: 18000,
      perKg: 18,
      port:  "Belawan, Indonesia",
    },
    minOrder:     15,
    minOrderUnit: "MT",
    img: "image/green_bean_robusta.webp",
  },
  {
    id: 3,
    name: "ROASTED COFFEE BEAN ARABICA",
    specs: {
      variety:    "Gayo / Mandailing / Java / Kintamani",
      origin:     "Aceh / Sumatra / West Java / East Java",
      grade:      "Grade 1",
      sizeScreen: "Screen 16–18",
      roastLevel: "Light roast / Medium roast / Dark roast",
    },
    price: {
      term:  "EXW",
      label: "EXW (Ex Works)",
      perMT: 43000,
      perKg: 43,
      port:  "Medan, Indonesia",
    },
    minOrder:     500,
    minOrderUnit: "kg",
    img: "image/roasted_coffee_bean_arabica.webp",
  },
  {
    id: 4,
    name: "ROASTED COFFEE BEAN ROBUSTA",
    specs: {
      variety:    "Lampung / Dampit",
      origin:     "Lampung / East Java",
      grade:      "Grade 1",
      sizeScreen: "Screen 15–18",
      roastLevel: "Light roast / Medium roast / Dark roast",
    },
    price: {
      term:  "FOB",
      label: "FOB (Free On Board)",
      perMT: 27000,
      perKg: 27,
      port:  "Tanjung Priok, Indonesia",
    },
    minOrder:     100,
    minOrderUnit: "kg",
    img: "image/roasted_coffee_bean_robusta.webp",
  },
  {
    id: 5,
    name: "GROUNDED COFFEE",
    specs: {
      grindSize: "Extra Coarse / Medium / Fine",
    },
    price: {
      term:  "FOB",
      label: "FOB (Free On Board)",
      perMT: 27000,
      perKg: 27,
      port:  "Tanjung Priok, Indonesia",
    },
    minOrder:     100,
    minOrderUnit: "kg",
    img: "image/roasted_grounded_coffee.webp",
  },
];

let cart = [];

/* ========== CART PERSISTENCE (localStorage) ========== */
function saveCart() {
  try {
    localStorage.setItem(CONFIG.cartKey, JSON.stringify(cart));
  } catch (e) {}
}

/* Hitung ulang harga dari price.perMT atau price.perKg sesuai unit tersimpan.
   Tidak pernah hardcode basePrice — semua baca dari p.price.* */
function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(CONFIG.cartKey) || "null");
    if (Array.isArray(saved)) {
      cart = saved
        .filter((c) => c && c.qty > 0 && products.some((p) => p.id === c.id))
        .map((c) => {
          const p    = products.find((p) => p.id === c.id);
          const unit = c.unit || p.minOrderUnit;
          const unitPrice = unit === "MT" ? (p.price.perMT ?? 0) : (p.price.perKg ?? 0);
          return {
            ...c,
            unit,
            price:        unitPrice,
            package:      p.price.term,
            packageLabel: p.price.label,
          };
        });
    }
  } catch (e) {}
}

/* ========== HELPERS ========== */
const usd = (n) =>
  "$ " + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/* Atribut onerror yang dipasang di semua <img> yang dirender JS */
const imgFallback = `onerror="this.onerror=null;this.src='${PLACEHOLDER_SRC}'"`;

/* ========== RENDER CATALOG ========== */
/* P1 #13 — renderProducts() didelegasikan ke fungsi kecil per bagian:
   renderSpecTable(p), renderPriceBlock(p), renderQtyControl(p), renderCard(p).
   Setiap fungsi bisa diuji / dimodifikasi secara mandiri. */

/* P0 #5 — Reset selectedUnit sebelum render ulang */
const selectedUnit = {};

/* --- Spec table HTML --- */
function renderSpecTable(p) {
  const s = p.specs;
  let rows = "";
  if ("grindSize" in s) {
    rows = `<tr><th>Grind Size</th><td>${s.grindSize}</td></tr>`;
  } else if ("roastLevel" in s) {
    rows = `
      <tr><th>Variety</th><td>${s.variety}</td></tr>
      <tr><th>Origin</th><td>${s.origin}</td></tr>
      <tr><th>Grade</th><td>${s.grade}</td></tr>
      <tr><th>Size Screen</th><td>${s.sizeScreen}</td></tr>
      <tr><th>Roast Level</th><td>${s.roastLevel}</td></tr>`;
  } else {
    rows = `
      <tr><th>Variety</th><td>${s.variety}</td></tr>
      <tr><th>Origin</th><td>${s.origin}</td></tr>
      <tr><th>Process Method</th><td>${s.process}</td></tr>
      <tr><th>Grade</th><td>${s.grade}</td></tr>
      <tr><th>Size Screen</th><td>${s.sizeScreen}</td></tr>
      <tr><th>Moisture</th><td>${s.moisture}</td></tr>
      <tr><th>Defect</th><td>${s.defect}</td></tr>
      <tr><th>Flavor Notes</th><td>${s.flavorNotes}</td></tr>`;
  }
  return `
    <div class="spec-box">
      <div class="spec-label">Product Specification</div>
      <table class="spec-table">${rows}</table>
      <div class="spec-note">You can also request a custom specification.</div>
    </div>`;
}

/* --- Price block HTML --- */
/* P1 #12 — Semua nilai harga dibaca dari p.price.* */
function renderPriceBlock(p) {
  const pr = p.price;
  return `
    <div class="price-block">
      <div class="price-term-label">🚢 ${pr.label} · ${pr.port}</div>
      ${pr.perMT ? `
        <div class="price-main">
          <span class="price-currency">USD</span>
          ${pr.perMT.toLocaleString("en-US")}
          <small>per Metric Ton (MT)</small>
        </div>
        <div class="price-divider"></div>
        <div class="price-alt">
          <span class="price-currency-sm">USD</span>
          ${pr.perKg}
          <small>per kg</small>
        </div>
      ` : `<div class="price-on-request">Price on Request</div>`}
    </div>`;
}

/* --- Qty control HTML --- */
/* P1 #17 — input qty diberi aria-describedby yang mengarah ke id min-order badge.
   Badge min-order diberi id="min-order-{p.id}" sebagai target deskripsi. */
function renderQtyControl(p) {
  const unitToggle = p.price.perMT && p.minOrderUnit === "kg" ? `
    <div class="unit-toggle">
      <span>Order in:</span>
      <button type="button" class="unit-btn active" id="unit-kg-${p.id}" onclick="setUnit(${p.id},'kg')">kg</button>
      <button type="button" class="unit-btn" id="unit-mt-${p.id}" onclick="setUnit(${p.id},'MT')">MT</button>
    </div>` : "";

  return `
    <div class="min-order" id="min-order-${p.id}">Min. order: ${p.minOrder} ${p.minOrderUnit}</div>
    ${unitToggle}
    <div class="qty-control">
      <button type="button" onclick="changeQty(${p.id},-1)" aria-label="Decrease quantity">−</button>
      <input
        type="number"
        id="qty-${p.id}"
        value="${p.minOrder}"
        min="${p.minOrder}"
        aria-label="Quantity"
        aria-describedby="min-order-${p.id}"
        oninput="validateQty(${p.id})"
        onblur="clampQty(${p.id})"
        onkeydown="if(event.key==='Enter') this.blur()"
      >
      <span class="qty-unit" id="unit-label-${p.id}">${p.minOrderUnit}</span>
      <button type="button" onclick="changeQty(${p.id},1)" aria-label="Increase quantity">+</button>
    </div>
    <button type="button" class="add-btn" onclick="addToCart(${p.id})">Add to Cart</button>`;
}

/* --- Full card HTML --- */
/* P1 #14 — Semua <img> yang dirender JS diberi imgFallback (onerror → SVG placeholder) */
function renderCard(p) {
  return `
    <div class="card">
      <div class="img-wrap">
        <img src="${p.img}" alt="${p.name}" loading="lazy" decoding="async" ${imgFallback}>
      </div>
      <div class="card-body">
        <h3>${p.name}</h3>
        ${renderSpecTable(p)}
        ${renderPriceBlock(p)}
        ${renderQtyControl(p)}
      </div>
    </div>`;
}

/* Render semua card ke grid */
function renderProducts() {
  products.forEach((p) => { delete selectedUnit[p.id]; });
  document.getElementById("product-grid").innerHTML = products.map(renderCard).join("");
}

/* ========== UNIT TOGGLE (kg / MT) ========== */

/* izinkan mengetik angka; kosong sementara dibolehkan */
function validateQty(id) {
  const input = document.getElementById(`qty-${id}`);
  input.value = input.value.replace(/[^0-9]/g, "");
}

/* hitung minimum order sesuai unit yang dipilih */
function getMinQty(p, unit) {
  if (unit === "MT") {
    /* green bean minOrder sudah dalam MT; produk kg: min 1 MT */
    return p.minOrderUnit === "MT" ? p.minOrder : 1;
  }
  return p.minOrder;
}

/* saat blur / enter: clamp ke [minQty, maxQty] */
function clampQty(id) {
  const p      = products.find((x) => x.id === id);
  const unit   = selectedUnit[id] || p.minOrderUnit;
  const minQty = getMinQty(p, unit);
  const input  = document.getElementById(`qty-${id}`);
  let val = parseInt(input.value);
  if (isNaN(val) || val < minQty) val = minQty;
  if (val > CONFIG.maxQty) val = CONFIG.maxQty;
  input.value = val;
}

function setUnit(id, unit) {
  const p = products.find((x) => x.id === id);
  selectedUnit[id] = unit;

  document.getElementById(`unit-kg-${id}`).classList.toggle("active", unit === "kg");
  document.getElementById(`unit-mt-${id}`).classList.toggle("active", unit === "MT");
  document.getElementById(`unit-label-${id}`).textContent = unit;

  const minQty = getMinQty(p, unit);
  const input  = document.getElementById(`qty-${id}`);
  input.min    = minQty;
  input.value  = minQty;

  /* perbarui teks min-order badge agar sesuai unit yang aktif */
  const badge = document.getElementById(`min-order-${id}`);
  if (badge) badge.textContent = `Min. order: ${minQty} ${unit}`;
}

/* ========== QTY ========== */
function changeQty(id, delta) {
  const p      = products.find((x) => x.id === id);
  const unit   = selectedUnit[id] || p.minOrderUnit;
  const minQty = getMinQty(p, unit);
  const input  = document.getElementById(`qty-${id}`);
  let val = parseInt(input.value) + delta;
  if (val < minQty) val = minQty;
  if (val > CONFIG.maxQty) val = CONFIG.maxQty;
  input.value = val;
}

/* ========== ADD TO CART ========== */
function addToCart(id) {
  const p      = products.find((x) => x.id === id);
  const unit   = selectedUnit[id] || p.minOrderUnit;
  const minQty = getMinQty(p, unit);

  /* clamp qty sebelum dipakai; sinkronkan input */
  let qty = parseInt(document.getElementById(`qty-${id}`).value);
  if (isNaN(qty) || qty < minQty) qty = minQty;
  if (qty > CONFIG.maxQty) qty = CONFIG.maxQty;
  document.getElementById(`qty-${id}`).value = qty;

  /* P1 #12 — harga dibaca dari p.price.* */
  const unitPrice = unit === "MT" ? (p.price.perMT ?? 0) : (p.price.perKg ?? 0);

  const existing = cart.find((c) => c.id === id);
  if (existing) {
    existing.qty += qty;
    if (existing.qty > CONFIG.maxQty) existing.qty = CONFIG.maxQty;
  } else {
    cart.push({
      id:           p.id,
      name:         p.name,
      img:          p.img,
      package:      p.price.term,
      packageLabel: p.price.label,
      price:        unitPrice,
      unit,
      qty,
    });
  }
  updateCart();
  openCart();
}

/* ========== UPDATE CART UI ========== */
function updateCart() {
  saveCart();
  const itemsEl     = document.getElementById("cart-items");
  const countEl     = document.getElementById("cart-count");
  const totalEl     = document.getElementById("cart-total");
  const totalLabel  = document.getElementById("cart-total-label");
  const totalNote   = document.getElementById("cart-total-note");
  const checkoutBtn = document.getElementById("checkout-btn");

  /* total qty, bukan jumlah baris */
  const totalQty = cart.reduce((s, c) => s + c.qty, 0);
  countEl.textContent = totalQty;

  if (cart.length === 0) {
    itemsEl.innerHTML = `<p class="cart-empty">Your cart is empty.</p>`;
    totalEl.textContent = "$ 0.00";
    if (totalLabel) totalLabel.textContent = "Total";
    if (totalNote)  totalNote.textContent  = "";
    checkoutBtn.disabled = true;
    return;
  }

  /* P1 #14 — gambar di cart juga diberi fallback onerror */
  itemsEl.innerHTML = cart
    .map((c, i) => `
    <div class="cart-item">
      <img src="${c.img}" alt="${c.name}" ${imgFallback}>
      <div class="info">
        <h4>${c.name}</h4>
        <span class="pkg">${c.package}</span>
        <div class="sub">${c.qty} ${c.unit} × ${c.price ? usd(c.price) : "Price on Request"} = <b>${c.price ? usd(c.qty * c.price) : "-"}</b></div>
      </div>
      <button type="button" class="remove" onclick="removeItem(${i})">Remove</button>
    </div>`)
    .join("");

  const hasPoR      = cart.some((c) => c.price === 0);
  const totalAmount = cart.reduce((s, c) => s + c.qty * c.price, 0);

  if (totalLabel) totalLabel.textContent = hasPoR ? "Total (partial) *" : "Total";
  totalEl.textContent = usd(totalAmount);
  if (totalNote) {
    totalNote.textContent = hasPoR
      ? "* One or more items are priced on request — final total will be confirmed by our team."
      : "";
  }
  checkoutBtn.disabled = false;
}

/* ========== REMOVE ITEM ========== */
function removeItem(index) {
  cart.splice(index, 1);
  updateCart();
}

/* ========== OPEN / CLOSE CART & MENU ========== */
function openCart() {
  closeMenu();
  document.getElementById("cart-panel").classList.add("active");
  document.getElementById("overlay").classList.add("active");
  document.body.classList.add("cart-open");
}
function closeCart() {
  document.getElementById("cart-panel").classList.remove("active");
  document.getElementById("overlay").classList.remove("active");
  document.body.classList.remove("cart-open");
}
function toggleMenu() {
  const btn  = document.getElementById("menu-btn");
  const menu = document.getElementById("mobile-menu");
  const open = menu.classList.toggle("open");
  btn.classList.toggle("open", open);
  btn.setAttribute("aria-expanded", open ? "true" : "false");
}
function closeMenu() {
  document.getElementById("mobile-menu").classList.remove("open");
  const btn = document.getElementById("menu-btn");
  btn.classList.remove("open");
  btn.setAttribute("aria-expanded", "false");
}

/* ========== WHATSAPP CHECKOUT ========== */
function checkoutWA() {
  if (cart.length === 0) return;

  const itemsNoPrice = cart.filter((c) => !c.price);
  const total        = cart.filter((c) => c.price > 0).reduce((s, c) => s + c.qty * c.price, 0);

  let pesan = `Hello *Alra Berjaya Abadi*, I would like to place an order:\n\n`;
  cart.forEach((c, i) => {
    pesan += `${i + 1}. ${c.name}\n`;
    pesan += `   Price Term: ${c.packageLabel}\n`;
    pesan += `   Quantity: ${c.qty} ${c.unit}\n`;
    if (c.price > 0) {
      pesan += `   Unit Price: ${CONFIG.currency} ${c.price} / ${c.unit}\n`;
      pesan += `   Subtotal: ${CONFIG.currency} ${(c.qty * c.price).toLocaleString("en-US")}\n\n`;
    } else {
      pesan += `   Unit Price: Price on Request\n`;
      pesan += `   Subtotal: -\n\n`;
    }
  });
  pesan += `━━━━━━━━━━━━━━\n`;
  if (itemsNoPrice.length > 0) {
    pesan += `*TOTAL: ${CONFIG.currency} ${total.toLocaleString("en-US")} + Price on Request for ${itemsNoPrice.map((c) => c.name).join(", ")}*\n\n`;
  } else {
    pesan += `*TOTAL: ${CONFIG.currency} ${total.toLocaleString("en-US")}*\n\n`;
  }
  pesan += `Please confirm availability and the next steps. Thank you 🙏`;

  window.open(`https://wa.me/${CONFIG.waNumber}?text=${encodeURIComponent(pesan)}`, "_blank", "noopener");
}

/* ========== MARQUEE: JEDA SAAT DISENTUH ========== */
/* Resume animasi pada touchend maupun touchcancel (gesture dibatalkan sistem) */
const marqueeBox   = document.querySelector(".marquee");
const marqueeTrack = document.querySelector(".marquee-track");
if (marqueeBox && marqueeTrack) {
  marqueeBox.addEventListener("touchstart",  () => { marqueeTrack.style.animationPlayState = "paused"; }, { passive: true });
  marqueeBox.addEventListener("touchend",    () => { marqueeTrack.style.animationPlayState = ""; },       { passive: true });
  marqueeBox.addEventListener("touchcancel", () => { marqueeTrack.style.animationPlayState = ""; },       { passive: true });
}

/* ========== INIT ========== */
renderProducts();
loadCart();
updateCart();
const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();
