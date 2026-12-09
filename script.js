/* ========== CONFIG ========== */
const WA_NUMBER = "6285388441135";

/* ========== PRODUCT DATA ========== */
/* Nilai spesifikasi di bawah adalah contoh wajar untuk kopi green bean —
   WAJIB disesuaikan dengan hasil lab / kontrak aktual sebelum dipublikasikan. */
const products = [
  {
    id: 1,
    name: "GREEN BEAN ARABICA",
    specs: {
      variety:       "Gayo / Mandailing / Java / Kintamani",
      origin:        "Aceh / Sumatra / West Java / East Java",
      process:       "Full Wash / Semi Wash / Natural / Honey / Wet Hulled",
      grade:         "Grade 1",
      sizeScreen:    "Screen 16–18",
      moisture:      "Max 12%",
      defect:        "Max 10%",
      flavorNotes:   "Fruity, chocolate, caramel, medium acidity, herbal, earty, spicy, heavy body",
    },
    priceTerm: "FOB",
    priceTermLabel: "FOB (Free On Board)",
    pricePerMT: 27000,
    basePrice: 27,
    port: "Belawan, Indonesia",
    minOrder: 15,
    minOrderUnit: "MT",
    img: "image/green_bean_arabica.webp",
  },
  {
    id: 2,
    name: "GREEN BEAN ROBUSTA",
    specs: {
      variety:       "Lampung / Dampit",
      origin:        "Lampung / East Java",
      process:       "Full Wash / Semi Wash / Natural / Honey / Wet Hulled",
      grade:         "Grade 1",
      sizeScreen:    "Screen 15–18",
      moisture:      "Max 12%",
      defect:        "Max 10%",
      flavorNotes:   "Dark chocolate, nutty, bold body",
    },
    priceTerm: "FOB",
    priceTermLabel: "FOB (Free On Board)",
    pricePerMT: 18000,
    basePrice: 18,
    port: "Belawan, Indonesia",
    minOrder: 15,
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
      roastLevel: "Light roast/ medium roast/ dark roast",
    },
    priceTerm: "EXW",
    priceTermLabel: "EXW (Ex Works)",
    pricePerMT: 43000,
    basePrice: 43,
    port: "Medan, Indonesia",
    minOrder: 500,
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
      roastLevel: "Light roast/ medium roast/ dark roast",
    },
    priceTerm: "FOB",
    priceTermLabel: "FOB (Free On Board)",
    pricePerMT: 27000,
    basePrice: 27,
    port: "Tanjung Priok, Indonesia",
    minOrder: 100,
    minOrderUnit: "kg",
    img: "image/roasted_coffee_bean_robusta.webp",
  },
  {
    id: 5,
    name: "GROUNDED COFFEE",
    specs: {
      grindSize: "Extra Coarse / Medium / Fine",
    },
    priceTerm: "FOB",
    priceTermLabel: "FOB (Free On Board)",
    pricePerMT: 27000,
    basePrice: 27,
    port: "Tanjung Priok, Indonesia",
    minOrder: 100,
    minOrderUnit: "kg",
    img: "image/roasted_grounded_coffee.webp",
  },
];

let cart = [];

/* ========== CART PERSISTENCE (localStorage) ========== */
const CART_KEY = "alra-cart-v4";
function saveCart() {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  } catch (e) {}
}

/* P0 #1 — loadCart: hitung ulang harga dari pricePerMT atau basePrice
   sesuai unit yang tersimpan per-item, bukan selalu ikut minOrderUnit. */
function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(CART_KEY) || "null");
    if (Array.isArray(saved)) {
      cart = saved
        .filter((c) => c && c.qty > 0 && products.some((p) => p.id === c.id))
        .map((c) => {
          const p = products.find((p) => p.id === c.id);
          /* gunakan unit yang tersimpan; fallback ke minOrderUnit jika tidak ada */
          const unit = c.unit || p.minOrderUnit;
          /* harga dihitung ulang sesuai unit — bukan selalu basePrice */
          const price = unit === "MT" ? (p.pricePerMT ?? 0) : (p.basePrice ?? 0);
          return {
            ...c,
            unit,
            price,
            package:      p.priceTerm,
            packageLabel: p.priceTermLabel,
          };
        });
    }
  } catch (e) {}
}

/* ========== HELPERS ========== */
const usd = (n) =>
  "$ " + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/* ========== RENDER CATALOG ========== */
/* P0 #5 — Reset selectedUnit di awal renderProducts() agar state unit
   lama tidak bocor saat katalog di-render ulang di masa depan. */
function renderProducts() {
  /* bersihkan selectedUnit untuk semua produk yang akan dirender */
  products.forEach((p) => {
    delete selectedUnit[p.id];
  });

  const grid = document.getElementById("product-grid");
  grid.innerHTML = products
    .map((p) => {
      return `
    <div class="card">
      <div class="img-wrap"><img src="${p.img}" alt="${p.name}" loading="lazy" decoding="async"></div>
      <div class="card-body">
        <h3>${p.name}</h3>
        <div class="spec-box">
          <div class="spec-label">Product Specification</div>
          <table class="spec-table">
            ${"grindSize" in p.specs ? `
            <tr><th>Grind Size</th><td>${p.specs.grindSize}</td></tr>
            ` : "roastLevel" in p.specs ? `
            <tr><th>Variety</th><td>${p.specs.variety}</td></tr>
            <tr><th>Origin</th><td>${p.specs.origin}</td></tr>
            <tr><th>Grade</th><td>${p.specs.grade}</td></tr>
            <tr><th>Size Screen</th><td>${p.specs.sizeScreen}</td></tr>
            <tr><th>Roast Level</th><td>${p.specs.roastLevel}</td></tr>
            ` : `
            <tr><th>Variety</th><td>${p.specs.variety}</td></tr>
            <tr><th>Origin</th><td>${p.specs.origin}</td></tr>
            <tr><th>Process Method</th><td>${p.specs.process}</td></tr>
            <tr><th>Grade</th><td>${p.specs.grade}</td></tr>
            <tr><th>Size Screen</th><td>${p.specs.sizeScreen}</td></tr>
            <tr><th>Moisture</th><td>${p.specs.moisture}</td></tr>
            <tr><th>Defect</th><td>${p.specs.defect}</td></tr>
            <tr><th>Flavor Notes</th><td>${p.specs.flavorNotes}</td></tr>
            `}
          </table>
          <div class="spec-note">You can also request a custom specification.</div>
        </div>

        <div class="price-block">
          <div class="price-term-label">🚢 ${p.priceTermLabel} · ${p.port}</div>
          ${p.pricePerMT ? `
          <div class="price-main">
            <span class="price-currency">USD</span>
            ${p.pricePerMT.toLocaleString("en-US")}
            <small>per Metric Ton (MT)</small>
          </div>
          <div class="price-divider"></div>
          <div class="price-alt">
            <span class="price-currency-sm">USD</span>
            ${p.basePrice}
            <small>per kg</small>
          </div>
          ` : `<div class="price-on-request">Price on Request</div>`}
        </div>

        <div class="min-order">Min. order: ${p.minOrder} ${p.minOrderUnit}</div>
        ${p.pricePerMT && p.minOrderUnit === "kg" ? `
        <div class="unit-toggle">
          <span>Order in:</span>
          <button type="button" class="unit-btn active" id="unit-kg-${p.id}" onclick="setUnit(${p.id},'kg')">kg</button>
          <button type="button" class="unit-btn" id="unit-mt-${p.id}" onclick="setUnit(${p.id},'MT')">MT</button>
        </div>
        ` : ""}
        <div class="qty-control">
          <button type="button" onclick="changeQty(${p.id},-1)" aria-label="Decrease quantity">−</button>
          <input type="number" id="qty-${p.id}" value="${p.minOrder}" min="${p.minOrder}"
            oninput="validateQty(${p.id})"
            onblur="clampQty(${p.id})"
            onkeydown="if(event.key==='Enter') this.blur()"
            aria-label="Quantity">
          <span class="qty-unit" id="unit-label-${p.id}">${p.minOrderUnit}</span>
          <button type="button" onclick="changeQty(${p.id},1)" aria-label="Increase quantity">+</button>
        </div>
        <button type="button" class="add-btn" onclick="addToCart(${p.id})">Add to Cart</button>
      </div>
    </div>
  `;
    })
    .join("");
}

/* ========== UNIT TOGGLE (kg / MT) ========== */
const selectedUnit = {};

/* izinkan mengetik angka, kosong sementara dibolehkan */
function validateQty(id) {
  const input = document.getElementById(`qty-${id}`);
  input.value = input.value.replace(/[^0-9]/g, "");
}

/* hitung minimum order sesuai unit yang dipilih */
function getMinQty(p, unit) {
  if (unit === "MT") {
    /* green bean: minOrder dalam MT langsung
       produk kg: min 1 MT */
    return p.minOrderUnit === "MT" ? p.minOrder : 1;
  }
  /* satuan kg: pakai minOrder langsung */
  return p.minOrder;
}

/* saat blur / enter: clamp ke min-max, tidak boleh di bawah minimum */
function clampQty(id) {
  const p = products.find((x) => x.id === id);
  const unit = selectedUnit[id] || p.minOrderUnit;
  const minQty = getMinQty(p, unit);
  const input = document.getElementById(`qty-${id}`);
  let val = parseInt(input.value);
  if (isNaN(val) || val < minQty) val = minQty;
  if (val > 9999) val = 9999;
  input.value = val;
}

function setUnit(id, unit) {
  const p = products.find((x) => x.id === id);
  selectedUnit[id] = unit;

  document.getElementById(`unit-kg-${id}`).classList.toggle("active", unit === "kg");
  document.getElementById(`unit-mt-${id}`).classList.toggle("active", unit === "MT");
  document.getElementById(`unit-label-${id}`).textContent = unit;

  const minQty = getMinQty(p, unit);
  const input = document.getElementById(`qty-${id}`);
  input.min = minQty;
  input.value = minQty;
}

/* ========== QTY ========== */
function changeQty(id, delta) {
  const p = products.find((x) => x.id === id);
  const unit = selectedUnit[id] || p.minOrderUnit;
  const minQty = getMinQty(p, unit);
  const input = document.getElementById(`qty-${id}`);
  let val = parseInt(input.value) + delta;
  if (val < minQty) val = minQty;
  if (val > 9999) val = 9999;
  input.value = val;
}

/* ========== ADD TO CART ========== */
/* P0 #3 — Clamp qty ke [minQty, 9999] sebelum push ke cart,
   lalu sinkronkan nilai input dengan nilai yang sudah di-clamp. */
function addToCart(id) {
  const p = products.find((x) => x.id === id);
  const unit = selectedUnit[id] || p.minOrderUnit;
  const minQty = getMinQty(p, unit);

  /* clamp qty sebelum dipakai */
  let qty = parseInt(document.getElementById(`qty-${id}`).value);
  if (isNaN(qty) || qty < minQty) qty = minQty;
  if (qty > 9999) qty = 9999;
  /* sinkronkan input agar tampil nilai yang sudah di-clamp */
  document.getElementById(`qty-${id}`).value = qty;

  /* harga sesuai unit yang dipilih */
  const unitPrice = unit === "MT" ? (p.pricePerMT ?? 0) : (p.basePrice ?? 0);

  const existing = cart.find((c) => c.id === id);
  if (existing) {
    existing.qty += qty;
    /* pastikan qty gabungan tidak melebihi 9999 */
    if (existing.qty > 9999) existing.qty = 9999;
  } else {
    cart.push({
      id:           p.id,
      name:         p.name,
      img:          p.img,
      package:      p.priceTerm,
      packageLabel: p.priceTermLabel,
      price:        unitPrice,
      unit:         unit,
      qty:          qty,
    });
  }
  updateCart();
  openCart();
}

/* ========== UPDATE CART UI ========== */
/* P0 #2 — cart-count menampilkan total qty (sum semua c.qty), bukan cart.length.
   P0 #4 — jika ada item price=0, label total jadi "Total (partial) *" + catatan. */
function updateCart() {
  saveCart();
  const itemsEl    = document.getElementById("cart-items");
  const countEl    = document.getElementById("cart-count");
  const totalEl    = document.getElementById("cart-total");
  const totalLabel = document.getElementById("cart-total-label");
  const totalNote  = document.getElementById("cart-total-note");
  const checkoutBtn = document.getElementById("checkout-btn");

  /* P0 #2 — total qty, bukan jumlah baris */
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

  itemsEl.innerHTML = cart
    .map(
      (c, i) => `
    <div class="cart-item">
      <img src="${c.img}" alt="${c.name}">
      <div class="info">
        <h4>${c.name}</h4>
        <span class="pkg">${c.package}</span>
        <div class="sub">${c.qty} ${c.unit} × ${c.price ? usd(c.price) : "Price on Request"} = <b>${c.price ? usd(c.qty * c.price) : "-"}</b></div>
      </div>
      <button type="button" class="remove" onclick="removeItem(${i})">Remove</button>
    </div>
  `,
    )
    .join("");

  const hasPoR      = cart.some((c) => c.price === 0);
  const totalAmount = cart.reduce((s, c) => s + c.qty * c.price, 0);

  /* P0 #4 — tunjukkan label & catatan "partial" jika ada item Price on Request */
  if (totalLabel) {
    totalLabel.textContent = hasPoR ? "Total (partial) *" : "Total";
  }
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
  document.body.classList.add("cart-open"); /* kunci scroll di belakang panel */
}
function closeCart() {
  document.getElementById("cart-panel").classList.remove("active");
  document.getElementById("overlay").classList.remove("active");
  document.body.classList.remove("cart-open");
}
function toggleMenu() {
  const btn = document.getElementById("menu-btn");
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

  const itemsWithPrice = cart.filter((c) => c.price > 0);
  const itemsNoPrice   = cart.filter((c) => !c.price);
  const total = itemsWithPrice.reduce((s, c) => s + c.qty * c.price, 0);

  let pesan = "Hello *Alra Berjaya Abadi*, I would like to place an order:\n\n";
  cart.forEach((c, i) => {
    pesan += `${i + 1}. ${c.name}\n`;
    pesan += `   Price Term: ${c.packageLabel}\n`;
    pesan += `   Quantity: ${c.qty} ${c.unit}\n`;
    if (c.price > 0) {
      pesan += `   Unit Price: USD ${c.price} / ${c.unit}\n`;
      pesan += `   Subtotal: USD ${(c.qty * c.price).toLocaleString("en-US")}\n\n`;
    } else {
      pesan += `   Unit Price: Price on Request\n`;
      pesan += `   Subtotal: -\n\n`;
    }
  });
  pesan += `━━━━━━━━━━━━━━\n`;
  if (itemsNoPrice.length > 0) {
    pesan += `*TOTAL: USD ${total.toLocaleString("en-US")} + Price on Request for ${itemsNoPrice.map(c => c.name).join(", ")}*\n\n`;
  } else {
    pesan += `*TOTAL: USD ${total.toLocaleString("en-US")}*\n\n`;
  }
  pesan += `Please confirm availability and the next steps. Thank you 🙏`;

  const url = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(pesan)}`;
  window.open(url, "_blank", "noopener");
}

/* ========== MARQUEE: JEDA SAAT DISENTUH (di HP tidak ada hover) ========== */
/* P0 #6 — tambah touchcancel agar animasi resume saat gesture dibatalkan */
const marqueeBox   = document.querySelector(".marquee");
const marqueeTrack = document.querySelector(".marquee-track");
if (marqueeBox && marqueeTrack) {
  marqueeBox.addEventListener(
    "touchstart",
    () => { marqueeTrack.style.animationPlayState = "paused"; },
    { passive: true },
  );
  marqueeBox.addEventListener(
    "touchend",
    () => { marqueeTrack.style.animationPlayState = ""; },
    { passive: true },
  );
  /* P0 #6 — resume animasi jika gesture dibatalkan sistem (mis. notifikasi masuk) */
  marqueeBox.addEventListener(
    "touchcancel",
    () => { marqueeTrack.style.animationPlayState = ""; },
    { passive: true },
  );
}

/* Init */
renderProducts();
loadCart();
updateCart();
const yearEl = document.getElementById("year");
if (yearEl) {
  yearEl.textContent = new Date().getFullYear();
}
