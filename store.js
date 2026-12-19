/* =========================================================
   mini-store | Interactive Cart, Filtering & Theme Logic
   ========================================================= */

const PRODUCTS = [
  {
    id: 1,
    name: "هاتف ذكي",
    category: "هواتف",
    price: 499,
    oldPrice: 579,
    discount: "14%-",
    badge: "الأكثر مبيعاً",
    rating: "4.9",
    reviews: 128,
    visualClass: "visual-phone",
    icon: "📱",
    desc: "شاشة AMOLED فائقة الوضوح 6.7 بوصة، معالج سريع، وبطارية تدوم طوال اليوم مع كاميرا احترافية."
  },
  {
    id: 2,
    name: "حاسوب محمول",
    category: "حواسيب",
    price: 899,
    oldPrice: 1050,
    discount: "15%-",
    badge: "مثالي للبرمجة",
    rating: "4.8",
    reviews: 94,
    visualClass: "visual-laptop",
    icon: "💻",
    desc: "أداء قوي بمعالج متعدد النواة، ذاكرة 16GB، وقرص SSD فائق السرعة لتشغيل بيئات التطوير بسلاسة."
  },
  {
    id: 3,
    name: "سماعات لاسلكية",
    category: "إكسسوارات",
    price: 119,
    oldPrice: 149,
    discount: "20%-",
    badge: "عزل ضوضاء",
    rating: "4.7",
    reviews: 210,
    visualClass: "visual-audio",
    icon: "🎧",
    desc: "صوت نقي محيطي مع تقنية عزل الضوضاء النشط وعلبة شحن تمنحك حتى 30 ساعة من التشغيل."
  },
  {
    id: 4,
    name: "ساعة ذكية",
    category: "إكسسوارات",
    price: 179,
    oldPrice: 219,
    discount: "18%-",
    badge: "مقاومة للماء",
    rating: "4.8",
    reviews: 86,
    visualClass: "visual-watch",
    icon: "⌚",
    desc: "متابعة ذكية للنشاط الرياضي ونبض القلب مع إشعارات فورية وتصميم أنيق خفيف الوزن."
  },
  {
    id: 5,
    name: "شاحن سريع",
    category: "إكسسوارات",
    price: 39,
    oldPrice: 55,
    discount: "29%-",
    badge: "65W GaN",
    rating: "4.9",
    reviews: 165,
    visualClass: "visual-charger",
    icon: "⚡",
    desc: "شاحن جداري بتقنية GaN بقدرة 65 واط ومنافذ USB-C متعددة لشحن الهاتف والحاسوب بأمان."
  }
];

const CART_KEY = "mini-store-cart";
const THEME_KEY = "mini-store-theme";

function getCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || [];
  } catch {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateNavCartBadge();
}

function getTotalItems(cart = getCart()) {
  return cart.reduce((sum, item) => sum + item.qty, 0);
}

function updateNavCartBadge() {
  const count = getTotalItems();
  document.querySelectorAll(".cart-count-badge").forEach(el => {
    el.textContent = count;
  });
}

function showToast(msg) {
  let toast = document.getElementById("storeToast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "storeToast";
    toast.className = "toast";
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.classList.add("show");
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}

function addToCart(productId) {
  const product = PRODUCTS.find(p => p.id === productId);
  if (!product) return;
  const cart = getCart();
  const existing = cart.find(item => item.id === productId);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id: productId, qty: 1 });
  }
  saveCart(cart);
  showToast(`تمت إضافة "${product.name}" إلى السلة ✓`);
}

function updateQty(productId, delta) {
  let cart = getCart();
  const item = cart.find(i => i.id === productId);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter(i => i.id !== productId);
  }
  saveCart(cart);
  renderCartPage();
}

function removeItem(productId) {
  const cart = getCart().filter(i => i.id !== productId);
  saveCart(cart);
  renderCartPage();
  showToast("تم حذف المنتج من السلة");
}

function clearCart() {
  saveCart([]);
  renderCartPage();
  showToast("تم إفراغ السلة بالكامل");
}

function renderProductsPage() {
  const grid = document.getElementById("productsGrid");
  if (!grid) return;

  const activeFilterBtn = document.querySelector(".filter-btn.active");
  const category = activeFilterBtn ? activeFilterBtn.dataset.category : "الكل";
  const searchInput = document.getElementById("productSearch");
  const query = searchInput ? searchInput.value.trim().toLowerCase() : "";

  const filtered = PRODUCTS.filter(p => {
    const matchCat = category === "الكل" || p.category === category;
    const matchText = p.name.toLowerCase().includes(query) || p.desc.toLowerCase().includes(query);
    return matchCat && matchText;
  });

  if (filtered.length === 0) {
    grid.innerHTML = `<div class="empty-cart" style="grid-column:1/-1;"><div class="empty-cart-icon">🔍</div><h3>لا توجد منتجات مطابقة</h3><p>جرّب البحث بكلمة أخرى أو اختر تصنيف "الكل".</p></div>`;
    return;
  }

  grid.innerHTML = filtered.map(p => `
    <article class="product-card">
      <div class="product-visual ${p.visualClass}">
        <span class="product-badge">${p.badge}</span>
        <span class="discount-tag">${p.discount}</span>
        <span style="font-size:4.2rem;" aria-hidden="true">${p.icon}</span>
      </div>
      <div class="product-body">
        <span class="product-cat">${p.category}</span>
        <h3 class="product-title">${p.id}. ${p.name}</h3>
        <p class="product-desc">${p.desc}</p>
        <div class="product-rating">★ ${p.rating} <span>(${p.reviews} تقييم)</span></div>
        <div class="product-footer">
          <div class="price-box">
            <span class="price-now">$${p.price}</span>
            <span class="price-old">$${p.oldPrice}</span>
          </div>
          <button class="btn btn-primary" type="button" onclick="addToCart(${p.id})">
            أضف للسلة +
          </button>
        </div>
      </div>
    </article>
  `).join("");
}

function renderCartPage() {
  const container = document.getElementById("cartItemsContainer");
  if (!container) return;

  const cart = getCart();
  const totalCount = getTotalItems(cart);
  const countText = document.getElementById("cartCountText");
  const clearBtn = document.getElementById("clearCartBtn");
  const checkoutBtn = document.getElementById("checkoutBtn");
  const subtotalEl = document.getElementById("summarySubtotal");
  const discountEl = document.getElementById("summaryDiscount");
  const totalEl = document.getElementById("summaryTotal");

  if (countText) countText.textContent = `العناصر المضافة: ${totalCount}`;

  if (cart.length === 0) {
    if (clearBtn) clearBtn.style.display = "none";
    if (checkoutBtn) checkoutBtn.disabled = true;
    if (subtotalEl) subtotalEl.textContent = "$0";
    if (discountEl) discountEl.textContent = "$0";
    if (totalEl) totalEl.textContent = "$0";

    container.innerHTML = `
      <div class="empty-cart">
        <div class="empty-cart-icon">🛒</div>
        <h3>سلة المشتريات فارغة حالياً</h3>
        <p>تصفّح عروضنا اليومية وأضف الأجهزة التي تناسبك إلى السلة.</p>
        <a href="products.html" class="btn btn-primary">تصفح المنتجات</a>
      </div>
    `;
    return;
  }

  if (clearBtn) clearBtn.style.display = "inline-flex";
  if (checkoutBtn) checkoutBtn.disabled = false;

  let subtotal = 0;
  let savings = 0;

  container.innerHTML = cart.map(entry => {
    const p = PRODUCTS.find(prod => prod.id === entry.id);
    if (!p) return "";
    const lineTotal = p.price * entry.qty;
    subtotal += lineTotal;
    savings += (p.oldPrice - p.price) * entry.qty;
    return `
      <div class="cart-item">
        <div class="cart-item-info">
          <span class="cart-thumb ${p.visualClass}">${p.icon}</span>
          <div>
            <div class="cart-item-name">${p.name}</div>
            <div class="cart-item-unit">سعر القطعة: $${p.price}</div>
          </div>
        </div>
        <div class="qty-controls">
          <button class="qty-btn" type="button" onclick="updateQty(${p.id}, 1)" aria-label="زيادة الكمية">+</button>
          <span class="qty-val">${entry.qty}</span>
          <button class="qty-btn" type="button" onclick="updateQty(${p.id}, -1)" aria-label="تقليل الكمية">−</button>
        </div>
        <div class="cart-item-subtotal">$${lineTotal}</div>
        <button class="btn btn-danger-ghost" type="button" onclick="removeItem(${p.id})" style="padding:0.4rem 0.7rem;font-size:0.82rem;">حذف</button>
      </div>
    `;
  }).join("");

  if (subtotalEl) subtotalEl.textContent = `$${subtotal}`;
  if (discountEl) discountEl.textContent = `-$${savings}`;
  if (totalEl) totalEl.textContent = `$${subtotal}`;
}

function initTheme() {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved) document.documentElement.setAttribute("data-theme", saved);
  const btn = document.getElementById("themeToggle");
  if (!btn) return;
  const syncIcon = () => {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    btn.textContent = isDark ? "☀️" : "🌙";
    btn.setAttribute("aria-label", isDark ? "التبديل للوضع الفاتح" : "التبديل للوضع الداكن");
  };
  syncIcon();
  btn.addEventListener("click", () => {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    const next = isDark ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem(THEME_KEY, next);
    syncIcon();
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  updateNavCartBadge();

  // Products page bindings
  if (document.getElementById("productsGrid")) {
    renderProductsPage();
    document.querySelectorAll(".filter-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        renderProductsPage();
      });
    });
    const search = document.getElementById("productSearch");
    if (search) search.addEventListener("input", renderProductsPage);
  }

  // Cart page bindings
  if (document.getElementById("cartItemsContainer")) {
    renderCartPage();
    const clearBtn = document.getElementById("clearCartBtn");
    if (clearBtn) clearBtn.addEventListener("click", clearCart);

    const checkoutBtn = document.getElementById("checkoutBtn");
    const modal = document.getElementById("checkoutModal");
    const closeModalBtn = document.getElementById("closeModalBtn");
    const modalSummary = document.getElementById("modalSummary");

    if (checkoutBtn && modal) {
      checkoutBtn.addEventListener("click", () => {
        const totalItems = getTotalItems();
        const totalText = document.getElementById("summaryTotal")?.textContent || "$0";
        if (modalSummary) {
          modalSummary.textContent = `تم استلام طلبك بنجاح لعدد (${totalItems}) منتج بقيمة إجمالية ${totalText}. سيتم التواصل معك لتأكيد التوصيل.`;
        }
        modal.classList.add("open");
        saveCart([]);
        renderCartPage();
      });
    }
    if (closeModalBtn && modal) {
      closeModalBtn.addEventListener("click", () => modal.classList.remove("open"));
    }
  }
});
