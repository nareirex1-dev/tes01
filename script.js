/* ========== CONFIG ========== */
const CONFIG = {
  waNumber: "6285388441135",
  currency: "USD",
  maxQty:   9999,
  cartKey:  "alra-cart-v4",
};

/* ========== PLACEHOLDER IMG (inline SVG) ========== */
const PLACEHOLDER_SRC =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300' viewBox='0 0 300 300'%3E%3Crect width='300' height='300' fill='%231a1a1a'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-size='14' fill='%23555'%3EImage not found%3C/text%3E%3C/svg%3E";

/* ========== PRODUCT DATA ========== */
/* WAJIB disesuaikan dengan hasil lab / kontrak aktual sebelum dipublikasikan.
   price: { term, label, perMT, perKg, port } — struktur ternormalisasi (P1 #12).
   category dipakai oleh filter chips P2 #19. */
const products = [
  {
    id: 1,
    name:     "GREEN BEAN ARABICA",
    category: "green-bean",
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
    price:        { term: "FOB", label: "FOB (Free On Board)", perMT: 27000, perKg: 27, port: "Belawan, Indonesia"      },
    minOrder:     15,
    minOrderUnit: "MT",
    img:          "image/green_bean_arabica.webp",
  },
  {
    id: 2,
    name:     "GREEN BEAN ROBUSTA",
    category: "green-bean",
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
    price:        { term: "FOB", label: "FOB (Free On Board)", perMT: 18000, perKg: 18, port: "Belawan, Indonesia"      },
    minOrder:     15,
    minOrderUnit: "MT",
    img:          "image/green_bean_robusta.webp",
  },
  {
    id: 3,
    name:     "ROASTED COFFEE BEAN ARABICA",
    category: "roasted",
    specs: {
      variety:    "Gayo / Mandailing / Java / Kintamani",
      origin:     "Aceh / Sumatra / West Java / East Java",
      grade:      "Grade 1",
      sizeScreen: "Screen 16–18",
      roastLevel: "Light roast / Medium roast / Dark roast",
    },
    price:        { term: "EXW", label: "EXW (Ex Works)",      perMT: 43000, perKg: 43, port: "Medan, Indonesia"        },
    minOrder:     500,
    minOrderUnit: "kg",
    img:          "image/roasted_coffee_bean_arabica.webp",
  },
  {
    id: 4,
    name:     "ROASTED COFFEE BEAN ROBUSTA",
    category: "roasted",
    specs: {
      variety:    "Lampung / Dampit",
      origin:     "Lampung / East Java",
      grade:      "Grade 1",
      sizeScreen: "Screen 15–18",
      roastLevel: "Light roast / Medium roast / Dark roast",
    },
    price:        { term: "FOB", label: "FOB (Free On Board)", perMT: 27000, perKg: 27, port: "Tanjung Priok, Indonesia" },
    minOrder:     100,
    minOrderUnit: "kg",
    img:          "image/roasted_coffee_bean_robusta.webp",
  },
  {
    id: 5,
    name:     "GROUNDED COFFEE",
    category: "ground",
    specs: {
      grindSize: "Extra Coarse / Medium / Fine",
    },
    price:        { term: "FOB", label: "FOB (Free On Board)", perMT: 27000, perKg: 27, port: "Tanjung Priok, Indonesia" },
    minOrder:     100,
    minOrderUnit: "kg",
    img:          "image/roasted_grounded_coffee.webp",
  },
];

let cart = [];

/* ========== CART PERSISTENCE ========== */
function saveCart() {
  try { localStorage.setItem(CONFIG.cartKey, JSON.stringify(cart)); } catch (e) {}
}
function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(CONFIG.cartKey) || "null");
    if (Array.isArray(saved)) {
      cart = saved
        .filter((c) => c && c.qty > 0 && products.some((p) => p.id === c.id))
        .map((c) => {
          const p    = products.find((p) => p.id === c.id);
          const unit = c.unit || p.minOrderUnit;
          return { ...c, unit, price: unit === "MT" ? (p.price.perMT ?? 0) : (p.price.perKg ?? 0), package: p.price.term, packageLabel: p.price.label };
        });
    }
  } catch (e) {}
}

/* ========== HELPERS ========== */
const usd = (n) => "$ " + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const imgFallback = `onerror="this.onerror=null;this.src='${PLACEHOLDER_SRC}'"`;

/* ========== RENDER HELPERS (P1 #13) ========== */
const selectedUnit = {};

function renderSpecTable(p) {
  const s = p.specs;
  let rows = "";
  if ("grindSize" in s) {
    rows = `<tr><th>Grind Size</th><td>${s.grindSize}</td></tr>`;
  } else if ("roastLevel" in s) {
    rows = `<tr><th>Variety</th><td>${s.variety}</td></tr>
      <tr><th>Origin</th><td>${s.origin}</td></tr>
      <tr><th>Grade</th><td>${s.grade}</td></tr>
      <tr><th>Size Screen</th><td>${s.sizeScreen}</td></tr>
      <tr><th>Roast Level</th><td>${s.roastLevel}</td></tr>`;
  } else {
    rows = `<tr><th>Variety</th><td>${s.variety}</td></tr>
      <tr><th>Origin</th><td>${s.origin}</td></tr>
      <tr><th>Process Method</th><td>${s.process}</td></tr>
      <tr><th>Grade</th><td>${s.grade}</td></tr>
      <tr><th>Size Screen</th><td>${s.sizeScreen}</td></tr>
      <tr><th>Moisture</th><td>${s.moisture}</td></tr>
      <tr><th>Defect</th><td>${s.defect}</td></tr>
      <tr><th>Flavor Notes</th><td>${s.flavorNotes}</td></tr>`;
  }
  return `<div class="spec-box">
    <div class="spec-label">Product Specification</div>
    <table class="spec-table">${rows}</table>
    <div class="spec-note">You can also request a custom specification.</div>
  </div>`;
}

function renderPriceBlock(p) {
  const pr = p.price;
  return `<div class="price-block">
    <div class="price-term-label">🚢 ${pr.label} · ${pr.port}</div>
    ${pr.perMT ? `
      <div class="price-main"><span class="price-currency">USD</span>${pr.perMT.toLocaleString("en-US")}<small>per Metric Ton (MT)</small></div>
      <div class="price-divider"></div>
      <div class="price-alt"><span class="price-currency-sm">USD</span>${pr.perKg}<small>per kg</small></div>
    ` : `<div class="price-on-request">Price on Request</div>`}
  </div>`;
}

function renderQtyControl(p) {
  const unitToggle = p.price.perMT && p.minOrderUnit === "kg" ? `
    <div class="unit-toggle">
      <span>Order in:</span>
      <button type="button" class="unit-btn active" id="unit-kg-${p.id}" onclick="setUnit(${p.id},'kg')">kg</button>
      <button type="button" class="unit-btn" id="unit-mt-${p.id}" onclick="setUnit(${p.id},'MT')">MT</button>
    </div>` : "";

  return `
    <div class="card-order">
      <div class="card-order-top">
        <div class="min-order" id="min-order-${p.id}">Min. ${p.minOrder} ${p.minOrderUnit}</div>
        ${unitToggle}
      </div>
      <div class="qty-row">
        <div class="qty-control">
          <button type="button" onclick="changeQty(${p.id},-1)" aria-label="Decrease quantity">−</button>
          <input type="number" id="qty-${p.id}" value="${p.minOrder}" min="${p.minOrder}"
            aria-label="Quantity" aria-describedby="min-order-${p.id}"
            oninput="validateQty(${p.id})" onblur="clampQty(${p.id})"
            onkeydown="if(event.key==='Enter') this.blur()">
          <span class="qty-unit" id="unit-label-${p.id}">${p.minOrderUnit}</span>
          <button type="button" onclick="changeQty(${p.id},1)" aria-label="Increase quantity">+</button>
        </div>
        <div class="card-actions">
          <button type="button" class="add-btn" onclick="addToCart(${p.id})">Add to Cart</button>
          <button type="button" class="download-btn" onclick="downloadSpec(${p.id})" title="Download Specification">📄</button>
        </div>
      </div>
    </div>`;
}

/* Label badge per kategori */
const CATEGORY_LABEL = {
  "green-bean": "Green Bean",
  "roasted":    "Roasted",
  "ground":     "Ground",
};

/* P2 #20 — data-id dipakai Quick View */
function renderCard(p) {
  const catLabel = CATEGORY_LABEL[p.category] || p.category;
  return `
    <div class="card" data-category="${p.category}" data-id="${p.id}">
      <div class="img-wrap" role="button" tabindex="0" aria-label="Quick view ${p.name}" onclick="openQuickView(${p.id})" onkeydown="if(event.key==='Enter'||event.key===' ')openQuickView(${p.id})">
        <img src="${p.img}" alt="${p.name}" loading="lazy" decoding="async" ${imgFallback}>
        <span class="card-category-badge" aria-hidden="true">${catLabel}</span>
        <div class="quick-view-hint" aria-hidden="true">🔍 Quick View</div>
      </div>
      <div class="card-body">
        <h3>${p.name}</h3>
        ${renderSpecTable(p)}
        ${renderPriceBlock(p)}
        ${renderQtyControl(p)}
      </div>
    </div>`;
}

/* ========== P2 #19 — SEARCH + FILTER CHIPS ========== */
/* State filter aktif dan teks pencarian */
let activeFilter = "all";
let searchQuery  = "";

function applyFilter() {
  const cards = document.querySelectorAll("#product-grid .card");
  let visibleCount = 0;
  cards.forEach((card) => {
    const cat   = card.dataset.category;
    const id    = parseInt(card.dataset.id);
    const p     = products.find((x) => x.id === id);
    const name  = p ? p.name.toLowerCase() : "";
    const matchCat    = activeFilter === "all" || cat === activeFilter;
    const matchSearch = name.includes(searchQuery.toLowerCase());
    const show = matchCat && matchSearch;
    /* Fade in/out via CSS class */
    if (show) {
      card.classList.remove("card-hidden");
      visibleCount++;
    } else {
      card.classList.add("card-hidden");
    }
  });
  /* Tampilkan pesan "no results" jika kosong */
  let noResult = document.getElementById("no-results");
  if (!noResult) {
    noResult = document.createElement("p");
    noResult.id = "no-results";
    noResult.className = "no-results-msg";
    document.getElementById("product-grid").after(noResult);
  }
  noResult.textContent = visibleCount === 0 ? "No products match your search." : "";
}

function setFilter(cat) {
  activeFilter = cat;
  /* update chip active state */
  document.querySelectorAll(".filter-chip").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.filter === cat);
    btn.setAttribute("aria-pressed", btn.dataset.filter === cat ? "true" : "false");
  });
  applyFilter();
}

function onSearchInput(val) {
  searchQuery = val.trim();
  applyFilter();
}

/* ========== RENDER CATALOG ========== */
function renderProducts() {
  products.forEach((p) => { delete selectedUnit[p.id]; });
  document.getElementById("product-grid").innerHTML = products.map(renderCard).join("");
}

/* ========== UNIT TOGGLE (kg / MT) ========== */
function validateQty(id) {
  const input = document.getElementById(`qty-${id}`);
  input.value = input.value.replace(/[^0-9]/g, "");
}
function getMinQty(p, unit) {
  return unit === "MT" ? (p.minOrderUnit === "MT" ? p.minOrder : 1) : p.minOrder;
}
function clampQty(id) {
  const p      = products.find((x) => x.id === id);
  const unit   = selectedUnit[id] || p.minOrderUnit;
  const input  = document.getElementById(`qty-${id}`);
  let val = parseInt(input.value);
  if (isNaN(val) || val < getMinQty(p, unit)) val = getMinQty(p, unit);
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
  input.min = minQty; input.value = minQty;
  const badge = document.getElementById(`min-order-${id}`);
  if (badge) badge.textContent = `Min. order: ${minQty} ${unit}`;
}
function changeQty(id, delta) {
  const p      = products.find((x) => x.id === id);
  const unit   = selectedUnit[id] || p.minOrderUnit;
  const input  = document.getElementById(`qty-${id}`);
  let val = parseInt(input.value) + delta;
  if (val < getMinQty(p, unit)) val = getMinQty(p, unit);
  if (val > CONFIG.maxQty) val = CONFIG.maxQty;
  input.value = val;
}

/* ========== ADD TO CART ========== */
function addToCart(id) {
  const p      = products.find((x) => x.id === id);
  const unit   = selectedUnit[id] || p.minOrderUnit;
  const minQty = getMinQty(p, unit);
  let qty = parseInt(document.getElementById(`qty-${id}`).value);
  if (isNaN(qty) || qty < minQty) qty = minQty;
  if (qty > CONFIG.maxQty) qty = CONFIG.maxQty;
  document.getElementById(`qty-${id}`).value = qty;
  const unitPrice = unit === "MT" ? (p.price.perMT ?? 0) : (p.price.perKg ?? 0);
  const existing = cart.find((c) => c.id === id);
  if (existing) {
    existing.qty += qty;
    if (existing.qty > CONFIG.maxQty) existing.qty = CONFIG.maxQty;
  } else {
    cart.push({ id: p.id, name: p.name, img: p.img, package: p.price.term, packageLabel: p.price.label, price: unitPrice, unit, qty });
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

  countEl.textContent = cart.reduce((s, c) => s + c.qty, 0);

  if (cart.length === 0) {
    itemsEl.innerHTML = `<p class="cart-empty">Your cart is empty.</p>`;
    totalEl.textContent = "$ 0.00";
    if (totalLabel) totalLabel.textContent = "Total";
    if (totalNote)  totalNote.textContent  = "";
    checkoutBtn.disabled = true;
    return;
  }
  itemsEl.innerHTML = cart.map((c, i) => `
    <div class="cart-item">
      <img src="${c.img}" alt="${c.name}" ${imgFallback}>
      <div class="info">
        <h4>${c.name}</h4>
        <span class="pkg">${c.package}</span>
        <div class="sub">${c.qty} ${c.unit} × ${c.price ? usd(c.price) : "Price on Request"} = <b>${c.price ? usd(c.qty * c.price) : "-"}</b></div>
      </div>
      <button type="button" class="remove" onclick="removeItem(${i})">Remove</button>
    </div>`).join("");

  const hasPoR      = cart.some((c) => c.price === 0);
  const totalAmount = cart.reduce((s, c) => s + c.qty * c.price, 0);
  if (totalLabel) totalLabel.textContent = hasPoR ? "Total (partial) *" : "Total";
  totalEl.textContent = usd(totalAmount);
  if (totalNote) totalNote.textContent = hasPoR ? "* One or more items are priced on request — final total will be confirmed by our team." : "";
  checkoutBtn.disabled = false;
}

function removeItem(index) { cart.splice(index, 1); updateCart(); }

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
    pesan += `${i + 1}. ${c.name}\n   Price Term: ${c.packageLabel}\n   Quantity: ${c.qty} ${c.unit}\n`;
    pesan += c.price > 0
      ? `   Unit Price: ${CONFIG.currency} ${c.price} / ${c.unit}\n   Subtotal: ${CONFIG.currency} ${(c.qty * c.price).toLocaleString("en-US")}\n\n`
      : `   Unit Price: Price on Request\n   Subtotal: -\n\n`;
  });
  pesan += `━━━━━━━━━━━━━━\n`;
  pesan += itemsNoPrice.length > 0
    ? `*TOTAL: ${CONFIG.currency} ${total.toLocaleString("en-US")} + Price on Request for ${itemsNoPrice.map((c) => c.name).join(", ")}*\n\n`
    : `*TOTAL: ${CONFIG.currency} ${total.toLocaleString("en-US")}*\n\n`;
  pesan += `Please confirm availability and the next steps. Thank you 🙏`;
  window.open(`https://wa.me/${CONFIG.waNumber}?text=${encodeURIComponent(pesan)}`, "_blank", "noopener");
}

/* ========== P2 #20 — QUICK VIEW MODAL ========== */
function openQuickView(id) {
  const p  = products.find((x) => x.id === id);
  if (!p) return;
  const modal    = document.getElementById("quick-view-modal");
  const overlay  = document.getElementById("qv-overlay");
  const imgEl    = document.getElementById("qv-img");
  const nameEl   = document.getElementById("qv-name");
  const specEl   = document.getElementById("qv-spec");
  const priceEl  = document.getElementById("qv-price");
  const addBtn   = document.getElementById("qv-add-btn");

  imgEl.src = p.img;
  imgEl.alt = p.name;
  nameEl.textContent = p.name;
  specEl.innerHTML   = renderSpecTable(p);
  priceEl.innerHTML  = renderPriceBlock(p);

  /* tombol Add to Cart di modal menambahkan minOrder langsung */
  addBtn.onclick = () => {
    /* gunakan minOrder sebagai qty default */
    const unit     = p.minOrderUnit;
    const minQty   = getMinQty(p, unit);
    const unitPrice = unit === "MT" ? (p.price.perMT ?? 0) : (p.price.perKg ?? 0);
    const existing = cart.find((c) => c.id === id);
    if (existing) {
      existing.qty = Math.min(existing.qty + minQty, CONFIG.maxQty);
    } else {
      cart.push({ id: p.id, name: p.name, img: p.img, package: p.price.term, packageLabel: p.price.label, price: unitPrice, unit, qty: minQty });
    }
    updateCart();
    closeQuickView();
    openCart();
  };

  modal.classList.add("active");
  overlay.classList.add("active");
  document.body.classList.add("modal-open");
  /* fokus ke tombol close agar keyboard navigasi langsung ke modal */
  document.getElementById("qv-close").focus();
}

function closeQuickView() {
  document.getElementById("quick-view-modal").classList.remove("active");
  document.getElementById("qv-overlay").classList.remove("active");
  document.body.classList.remove("modal-open");
}

/* Tutup Quick View dengan tombol ESC */
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeQuickView();
});

/* ========== P2 #21 — DOWNLOAD SPEC (PRINT) ========== */
/* Membuat iframe tersembunyi berisi HTML spec produk, lalu trigger print.
   Tidak butuh file PDF eksternal. */
function downloadSpec(id) {
  const p = products.find((x) => x.id === id);
  if (!p) return;

  /* Bangun tabel spec sebagai teks murni agar printable */
  const s = p.specs;
  let specRows = "";
  const addRow = (label, val) => { specRows += `<tr><th>${label}</th><td>${val}</td></tr>`; };
  if ("grindSize"  in s) addRow("Grind Size", s.grindSize);
  if ("variety"    in s) addRow("Variety", s.variety);
  if ("origin"     in s) addRow("Origin", s.origin);
  if ("process"    in s) addRow("Process Method", s.process);
  if ("grade"      in s) addRow("Grade", s.grade);
  if ("sizeScreen" in s) addRow("Size Screen", s.sizeScreen);
  if ("moisture"   in s) addRow("Moisture", s.moisture);
  if ("defect"     in s) addRow("Defect", s.defect);
  if ("roastLevel" in s) addRow("Roast Level", s.roastLevel);
  if ("flavorNotes"in s) addRow("Flavor Notes", s.flavorNotes);

  const pr = p.price;
  const priceText = pr.perMT
    ? `USD ${pr.perMT.toLocaleString("en-US")} / MT &nbsp;|&nbsp; USD ${pr.perKg} / kg`
    : "Price on Request";

  const html = `<!doctype html><html lang="en"><head>
    <meta charset="UTF-8">
    <title>Spec — ${p.name}</title>
    <style>
      body{font-family:Arial,sans-serif;padding:32px;color:#111;max-width:720px;margin:auto}
      h1{font-size:1.4rem;margin-bottom:4px}
      .sub{color:#555;font-size:.9rem;margin-bottom:24px}
      table{width:100%;border-collapse:collapse;margin-bottom:20px}
      th,td{padding:8px 12px;border:1px solid #ccc;text-align:left;font-size:.9rem}
      th{background:#f5f5f5;font-weight:600;width:40%}
      .price-box{border:2px solid #ffc400;border-radius:8px;padding:14px 18px;margin-bottom:20px}
      .price-box h2{font-size:1rem;margin-bottom:6px;color:#333}
      .price-val{font-size:1.3rem;font-weight:700}
      .footer{margin-top:32px;font-size:.8rem;color:#888;border-top:1px solid #ddd;padding-top:12px}
      @media print{body{padding:16px}}
    </style>
  </head><body>
    <h1>${p.name}</h1>
    <p class="sub">Product Specification Sheet &nbsp;·&nbsp; Alra Berjaya Abadi &nbsp;·&nbsp; alraberjayaabadi@gmail.com</p>
    <table>${specRows}</table>
    <div class="price-box">
      <h2>Price (${pr.label} · ${pr.port})</h2>
      <div class="price-val">${priceText}</div>
      <p style="margin-top:6px;font-size:.82rem;color:#555">Min. order: ${p.minOrder} ${p.minOrderUnit} &nbsp;·&nbsp; Prices subject to change without notice.</p>
    </div>
    <p class="footer">Generated by alraberjayaabadi.com &nbsp;·&nbsp; For inquiry: wa.me/${CONFIG.waNumber}</p>
  </body></html>`;

  const iframe = document.createElement("iframe");
  iframe.style.cssText = "position:fixed;top:-9999px;left:-9999px;width:0;height:0;border:none";
  document.body.appendChild(iframe);
  iframe.contentDocument.open();
  iframe.contentDocument.write(html);
  iframe.contentDocument.close();
  iframe.contentWindow.focus();
  /* Beri jeda agar browser render konten sebelum print */
  setTimeout(() => {
    iframe.contentWindow.print();
    setTimeout(() => document.body.removeChild(iframe), 2000);
  }, 400);
}

/* ========== P2 #22 — FAQ ACCORDION ========== */
/* Toggle satu item, tutup item lain di group yang sama */
function toggleFaq(btn) {
  const item   = btn.closest(".faq-item");
  const answer = item.querySelector(".faq-answer");
  const isOpen = item.classList.contains("open");

  /* tutup semua di accordion parent */
  const siblings = item.closest(".faq-list").querySelectorAll(".faq-item");
  siblings.forEach((s) => {
    s.classList.remove("open");
    s.querySelector(".faq-answer").style.maxHeight = null;
    s.querySelector(".faq-btn").setAttribute("aria-expanded", "false");
  });

  /* buka item yang diklik (kecuali memang sudah terbuka — toggle) */
  if (!isOpen) {
    item.classList.add("open");
    answer.style.maxHeight = answer.scrollHeight + "px";
    btn.setAttribute("aria-expanded", "true");
  }
}

/* ========== MARQUEE ========== */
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
