// State
let currentUser = null;
let currentRole = null;
let currentPage = 'home';
let currentMerchantPage = 'dashboard';
let theme = localStorage.getItem('theme') || 
  (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
let products = [];
let cart = [];
let orders = [];
let searchQuery = '';
let selectedCategory = '';

// Initialize
document.addEventListener('DOMContentLoaded', init);

function init() {
  document.querySelectorAll('#year, .auth-year').forEach(el => el.textContent = new Date().getFullYear());
  document.querySelectorAll('.footer-year').forEach(el => el.textContent = new Date().getFullYear());
  applyTheme();
  
  // Check if user is logged in
  currentUser = authApi.getCurrentUser();
  if (currentUser) {
    currentRole = currentUser.role;
    showApp();
  } else {
    showAuthPage();
  }
}

// Auth Functions
function showAuthPage() {
  document.getElementById('auth-page').classList.remove('hidden');
  document.getElementById('role-select').classList.add('hidden');
  document.getElementById('customer-app').classList.add('hidden');
  document.getElementById('merchant-app').classList.add('hidden');
}

function switchAuthTab(tab) {
  const loginForm = document.getElementById('login-form');
  const registerForm = document.getElementById('register-form');
  const tabs = document.querySelectorAll('.auth-tab');
  const subtitle = document.getElementById('auth-subtitle');
  const errorDiv = document.getElementById('auth-error');
  
  errorDiv.classList.add('hidden');
  
  tabs.forEach(t => t.classList.remove('active'));
  
  if (tab === 'login') {
    tabs[0].classList.add('active');
    loginForm.classList.remove('hidden');
    registerForm.classList.add('hidden');
    subtitle.textContent = 'تسجيل الدخول للمتابعة';
  } else {
    tabs[1].classList.add('active');
    loginForm.classList.add('hidden');
    registerForm.classList.remove('hidden');
    subtitle.textContent = 'إنشاء حساب جديد';
  }
}

async function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;
  const btn = document.getElementById('login-btn');
  const errorDiv = document.getElementById('auth-error');
  
  btn.disabled = true;
  btn.innerHTML = '<span class="spinner"></span> جاري تسجيل الدخول...';
  errorDiv.classList.add('hidden');
  
  try {
    currentUser = await authApi.login(email, password);
    currentRole = currentUser.role;
    showApp();
  } catch (err) {
    errorDiv.textContent = err.message;
    errorDiv.classList.remove('hidden');
  } finally {
    btn.disabled = false;
    btn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20">
      <path stroke-linecap="round" stroke-linejoin="round" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
    </svg> تسجيل الدخول`;
  }
}

async function handleRegister(e) {
  e.preventDefault();
  const name = document.getElementById('register-name').value.trim();
  const email = document.getElementById('register-email').value.trim();
  const password = document.getElementById('register-password').value;
  const role = document.getElementById('register-role').value;
  const btn = document.getElementById('register-btn');
  const errorDiv = document.getElementById('auth-error');
  
  btn.disabled = true;
  btn.innerHTML = '<span class="spinner"></span> جاري إنشاء الحساب...';
  errorDiv.classList.add('hidden');
  
  try {
    currentUser = await authApi.register(name, email, password, role);
    currentRole = currentUser.role;
    showApp();
  } catch (err) {
    errorDiv.textContent = err.message;
    errorDiv.classList.remove('hidden');
  } finally {
    btn.disabled = false;
    btn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20">
      <path stroke-linecap="round" stroke-linejoin="round" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
    </svg> إنشاء حساب`;
  }
}

// Role Selection (kept for backward compatibility)
function selectRole(role) {
  currentRole = role;
  localStorage.setItem('userRole', role);
  showApp();
}

function logout() {
  authApi.logout();
  currentUser = null;
  currentRole = null;
  showAuthPage();
  // Reset forms
  document.getElementById('login-form').reset();
  document.getElementById('register-form').reset();
  switchAuthTab('login');
}

function showRoleSelect() {
  document.getElementById('auth-page').classList.add('hidden');
  document.getElementById('role-select').classList.remove('hidden');
  document.getElementById('customer-app').classList.add('hidden');
  document.getElementById('merchant-app').classList.add('hidden');
}

function showApp() {
  document.getElementById('auth-page').classList.add('hidden');
  document.getElementById('role-select').classList.add('hidden');
  if (currentRole === 'merchant') {
    document.getElementById('customer-app').classList.add('hidden');
    document.getElementById('merchant-app').classList.remove('hidden');
    navigateMerchant('dashboard');
  } else {
    document.getElementById('merchant-app').classList.add('hidden');
    document.getElementById('customer-app').classList.remove('hidden');
    navigate('home');
  }
}

// Theme
function toggleTheme() {
  theme = theme === 'dark' ? 'light' : 'dark';
  localStorage.setItem('theme', theme);
  applyTheme();
}

function applyTheme() {
  document.documentElement.classList.toggle('dark', theme === 'dark');
  
  // Update theme icons
  const lightIcons = document.querySelectorAll('#theme-icon-light, #m-theme-light');
  const darkIcons = document.querySelectorAll('#theme-icon-dark, #m-theme-dark');
  
  lightIcons.forEach(el => el.classList.toggle('hidden', theme === 'dark'));
  darkIcons.forEach(el => el.classList.toggle('hidden', theme !== 'dark'));
  
  const themeText = document.getElementById('theme-text');
  if (themeText) themeText.textContent = theme === 'dark' ? 'الوضع الفاتح' : 'الوضع الداكن';
}

// Mobile Menu
function toggleMobileMenu() {
  const menu = document.getElementById('mobile-menu');
  const menuIcon = document.getElementById('menu-icon');
  const closeIcon = document.getElementById('close-icon');
  
  menu.classList.toggle('hidden');
  menuIcon.classList.toggle('hidden');
  closeIcon.classList.toggle('hidden');
}

function toggleSidebar() {
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebar-overlay');
  
  sidebar.classList.toggle('open');
  overlay.classList.toggle('hidden');
}

// Navigation
function navigate(page, params = {}) {
  currentPage = page;
  searchQuery = params.q || '';
  selectedCategory = params.category || '';
  
  // Update nav links
  document.querySelectorAll('.nav-link[data-page]').forEach(link => {
    link.classList.toggle('active', link.dataset.page === page);
  });
  
  renderCustomerPage();
  window.scrollTo(0, 0);
}

function navigateMerchant(page) {
  currentMerchantPage = page;
  
  // Update sidebar links
  document.querySelectorAll('.sidebar-link[data-page]').forEach(link => {
    link.classList.toggle('active', link.dataset.page === page);
  });
  
  // Update page title
  const titles = {
    'dashboard': 'لوحة التحكم',
    'm-products': 'المنتجات',
    'm-orders': 'الطلبات'
  };
  document.getElementById('merchant-page-title').textContent = titles[page] || 'لوحة التحكم';
  
  renderMerchantPage();
  toggleSidebar(); // Close sidebar on mobile
  window.scrollTo(0, 0);
}

// Search
function searchProducts(e) {
  e.preventDefault();
  const input = e.target.querySelector('input');
  navigate('products', { q: input.value.trim() });
  toggleMobileMenu();
}

// Customer Pages
async function renderCustomerPage() {
  const content = document.getElementById('customer-content');
  
  switch (currentPage) {
    case 'home':
      await renderHome(content);
      break;
    case 'products':
      await renderProducts(content);
      break;
    case 'product-details':
      await renderProductDetails(content);
      break;
    case 'cart':
      await renderCart(content);
      break;
    case 'checkout':
      await renderCheckout(content);
      break;
    case 'orders':
      await renderOrders(content);
      break;
    case 'order-details':
      await renderOrderDetails(content);
      break;
  }
  
  updateCartCount();
}

async function updateCartCount() {
  try {
    cart = await api.getCart();
    const count = cart.reduce((sum, item) => sum + item.qty, 0);
    document.getElementById('cart-count').textContent = count > 99 ? '99+' : count;
  } catch (e) {}
}

// Home Page
async function renderHome(content) {
  content.innerHTML = `
    <div class="page-container">
      <div class="hero">
        <h1>مرحباً بك في سوق</h1>
        <p>اكتشف أفضل المنتجات بأسعار منافسة مع خدمة توصيل سريعة</p>
        <div class="hero-actions">
          <button class="btn btn-primary" onclick="navigate('products')">تصفح المنتجات</button>
          <button class="btn btn-secondary" onclick="navigate('orders')">طلباتي</button>
        </div>
      </div>
      <div class="featured-section">
        <h2>أحدث المنتجات</h2>
        <div id="featured-products" class="products-grid">
          ${renderSkeletons(4)}
        </div>
      </div>
    </div>
  `;
  
  try {
    products = await api.getProducts();
    const featured = products.slice(0, 4);
    document.getElementById('featured-products').innerHTML = featured.map(renderProductCard).join('');
  } catch (e) {
    document.getElementById('featured-products').innerHTML = '<p class="error-message">فشل تحميل المنتجات</p>';
  }
}

// Products Page
async function renderProducts(content) {
  content.innerHTML = `
    <div class="page-container">
      <div class="section-header">
        <div>
          <h1 class="section-title">المنتجات</h1>
          <p class="section-subtitle">تصفح جميع المنتجات المتاحة</p>
        </div>
        <div class="search-form">
          <svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input type="search" id="products-search" placeholder="ابحث عن منتج..." class="search-input" value="${searchQuery}" oninput="filterProducts()">
        </div>
      </div>
      <div id="categories" class="categories"></div>
      <div id="products-grid" class="products-grid">${renderSkeletons(8)}</div>
    </div>
  `;
  
  try {
    products = await api.getProducts();
    renderCategories();
    filterProducts();
  } catch (e) {
    document.getElementById('products-grid').innerHTML = '<div class="empty-state card"><p>فشل تحميل المنتجات</p></div>';
  }
}

function renderCategories() {
  const categories = [...new Set(products.map(p => p.category).filter(Boolean))];
  const container = document.getElementById('categories');
  
  if (categories.length === 0) {
    container.innerHTML = '';
    return;
  }
  
  container.innerHTML = `
    <button class="category-btn ${!selectedCategory ? 'active' : ''}" onclick="setCategory('')">الكل</button>
    ${categories.map(cat => `
      <button class="category-btn ${selectedCategory === cat ? 'active' : ''}" onclick="setCategory('${cat}')">${cat}</button>
    `).join('')}
  `;
}

function setCategory(cat) {
  selectedCategory = cat;
  renderCategories();
  filterProducts();
}

function filterProducts() {
  const query = document.getElementById('products-search')?.value.toLowerCase() || searchQuery.toLowerCase();
  let filtered = products;
  
  if (query) {
    filtered = filtered.filter(p => p.name.toLowerCase().includes(query));
  }
  if (selectedCategory) {
    filtered = filtered.filter(p => p.category === selectedCategory);
  }
  
  const grid = document.getElementById('products-grid');
  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="empty-state card" style="grid-column: 1/-1">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <h3>لا توجد نتائج</h3>
        <p>${query ? `لم نجد منتجات تطابق "${query}"` : 'لا توجد منتجات في هذه الفئة'}</p>
      </div>
    `;
  } else {
    grid.innerHTML = filtered.map(renderProductCard).join('');
  }
}

function renderProductCard(product) {
  return `
    <div class="card-hover product-card">
      <div class="product-image" onclick="viewProduct(${product.id})">
        ${product.image 
          ? `<img src="${product.image}" alt="${product.name}">` 
          : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>`
        }
      </div>
      <div class="product-info">
        <div class="product-header">
          <span class="product-name" onclick="viewProduct(${product.id})">${product.name}</span>
          ${product.stock > 0 ? '<span class="badge badge-success">متاح</span>' : ''}
        </div>
        ${product.category ? `<p class="product-category">${product.category}</p>` : ''}
        <div class="product-footer">
          <span class="product-price">${product.price} ج.م</span>
          <button class="btn btn-primary add-to-cart-btn" onclick="addToCart(${product.id})" id="add-btn-${product.id}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            أضف
          </button>
        </div>
      </div>
    </div>
  `;
}

async function addToCart(productId) {
  const btn = document.getElementById(`add-btn-${productId}`);
  const originalHTML = btn.innerHTML;
  
  btn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
    <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg> تمت الإضافة`;
  btn.classList.remove('btn-primary');
  btn.classList.add('btn-success');
  
  try {
    await api.addToCart(productId);
    updateCartCount();
  } catch (e) {}
  
  setTimeout(() => {
    btn.innerHTML = originalHTML;
    btn.classList.remove('btn-success');
    btn.classList.add('btn-primary');
  }, 1500);
}

function viewProduct(id) {
  currentPage = 'product-details';
  window.productId = id;
  renderCustomerPage();
}

// Product Details
async function renderProductDetails(content) {
  content.innerHTML = `<div class="page-container"><div class="skeleton" style="height: 400px; border-radius: 1rem;"></div></div>`;
  
  try {
    const product = await api.getProduct(window.productId);
    window.currentProduct = product;
    window.productQty = 1;
    
    content.innerHTML = `
      <div class="page-container">
        <nav class="breadcrumb">
          <a href="#" onclick="navigate('home')">الرئيسية</a>
          <span>/</span>
          <a href="#" onclick="navigate('products')">المنتجات</a>
          <span>/</span>
          <span>${product.name}</span>
        </nav>
        <div class="product-details">
          <div class="card product-gallery">
            <div class="product-gallery-image">
              ${product.image 
                ? `<img src="${product.image}" alt="${product.name}">` 
                : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>`
              }
            </div>
          </div>
          <div class="product-details-info">
            ${product.category ? `<span class="badge badge-info">${product.category}</span>` : ''}
            <h1 class="product-details-title">${product.name}</h1>
            <div class="product-details-price">
              <span>${product.price}</span>
              <span>ج.م</span>
            </div>
            ${product.description ? `<p class="product-details-desc">${product.description}</p>` : ''}
            ${product.stock !== undefined ? `
              <span class="badge ${product.stock > 0 ? 'badge-success' : 'badge-warning'}">
                ${product.stock > 0 ? `متاح (${product.stock} قطعة)` : 'غير متاح'}
              </span>
            ` : ''}
            <div class="qty-selector">
              <label>الكمية:</label>
              <div class="qty-selector-controls">
                <button class="btn btn-secondary qty-btn" onclick="updateProductQty(-1)">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M20 12H4" /></svg>
                </button>
                <span class="qty-selector-value" id="product-qty">1</span>
                <button class="btn btn-secondary qty-btn" onclick="updateProductQty(1)">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" /></svg>
                </button>
              </div>
            </div>
            <button class="btn btn-primary add-btn" onclick="addProductToCart()" id="add-product-btn">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              أضف للسلة
            </button>
            <div class="product-total">
              <span>الإجمالي:</span>
              <span id="product-total">${product.price} ج.م</span>
            </div>
          </div>
        </div>
      </div>
    `;
  } catch (e) {
    navigate('products');
  }
}

function updateProductQty(delta) {
  const product = window.currentProduct;
  const maxQty = product.stock || 99;
  window.productQty = Math.max(1, Math.min(maxQty, window.productQty + delta));
  document.getElementById('product-qty').textContent = window.productQty;
  document.getElementById('product-total').textContent = `${product.price * window.productQty} ج.م`;
}

async function addProductToCart() {
  const btn = document.getElementById('add-product-btn');
  btn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
    <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg> تمت الإضافة`;
  btn.classList.remove('btn-primary');
  btn.classList.add('btn-success');
  
  await api.addToCart(window.currentProduct.id, window.productQty);
  updateCartCount();
  
  setTimeout(() => {
    btn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      <path stroke-linecap="round" stroke-linejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
    </svg> أضف للسلة`;
    btn.classList.remove('btn-success');
    btn.classList.add('btn-primary');
  }, 2000);
}

// Cart Page
async function renderCart(content) {
  content.innerHTML = `<div class="page-container"><div class="skeleton" style="height: 300px; border-radius: 1rem;"></div></div>`;
  
  try {
    cart = await api.getCart();
    
    if (cart.length === 0) {
      content.innerHTML = `
        <div class="page-container">
          <div class="card empty-state" style="max-width: 32rem; margin: 0 auto;">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            <h3>السلة فارغة</h3>
            <p>لم تضف أي منتجات للسلة بعد</p>
            <button class="btn btn-primary" onclick="navigate('products')">تصفح المنتجات</button>
          </div>
        </div>
      `;
      return;
    }
    
    const total = cart.reduce((sum, item) => sum + item.product.price * item.qty, 0);
    const itemCount = cart.reduce((sum, item) => sum + item.qty, 0);
    
    content.innerHTML = `
      <div class="page-container">
        <div class="section-header">
          <h1 class="section-title">سلة التسوق</h1>
          <button class="btn btn-secondary" style="color: #ef4444;" onclick="clearCart()">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="16" height="16">
              <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
            تفريغ السلة
          </button>
        </div>
        <div class="cart-layout">
          <div class="cart-items">
            ${cart.map(item => renderCartItem(item)).join('')}
          </div>
          <div class="card order-summary">
            <h2>ملخص الطلب</h2>
            <div class="summary-row"><span>عدد المنتجات</span><span>${itemCount} منتج</span></div>
            <div class="summary-row"><span>المجموع الفرعي</span><span>${total} ج.م</span></div>
            <div class="summary-row free"><span>الشحن</span><span>مجاني</span></div>
            <div class="summary-divider"></div>
            <div class="summary-total"><span>الإجمالي</span><span>${total} ج.م</span></div>
            <button class="btn btn-primary checkout-btn" onclick="navigate('checkout')">إتمام الطلب</button>
            <button class="btn btn-secondary continue-btn" onclick="navigate('products')">متابعة التسوق</button>
          </div>
        </div>
      </div>
    `;
  } catch (e) {
    content.innerHTML = '<div class="page-container"><p class="error-message">فشل تحميل السلة</p></div>';
  }
}

function renderCartItem(item) {
  return `
    <div class="card cart-item">
      <div class="cart-item-image" onclick="viewProduct(${item.product.id})">
        ${item.product.image 
          ? `<img src="${item.product.image}" alt="${item.product.name}">` 
          : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>`
        }
      </div>
      <div class="cart-item-details">
        <a class="cart-item-name" onclick="viewProduct(${item.product.id})">${item.product.name}</a>
        <p class="cart-item-price">${item.product.price} ج.م</p>
        <div class="cart-item-controls">
          <div class="qty-controls">
            <button class="btn btn-secondary qty-btn" onclick="updateCartQty(${item.product.id}, ${item.qty - 1})">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M20 12H4" /></svg>
            </button>
            <span class="qty-value">${item.qty}</span>
            <button class="btn btn-secondary qty-btn" onclick="updateCartQty(${item.product.id}, ${item.qty + 1})">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" /></svg>
            </button>
          </div>
          <button class="remove-btn" onclick="removeCartItem(${item.product.id})">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>
      <div class="cart-item-subtotal">${item.product.price * item.qty} ج.م</div>
    </div>
  `;
}

async function updateCartQty(productId, qty) {
  if (qty <= 0) {
    await removeCartItem(productId);
    return;
  }
  await api.updateCartItem(productId, qty);
  renderCart(document.getElementById('customer-content'));
}

async function removeCartItem(productId) {
  await api.removeFromCart(productId);
  renderCart(document.getElementById('customer-content'));
}

async function clearCart() {
  if (!confirm('هل أنت متأكد من تفريغ السلة؟')) return;
  await api.clearCart();
  renderCart(document.getElementById('customer-content'));
}

// Checkout Page
async function renderCheckout(content) {
  cart = await api.getCart();
  
  if (cart.length === 0) {
    navigate('cart');
    return;
  }
  
  const total = cart.reduce((sum, item) => sum + item.product.price * item.qty, 0);
  
  content.innerHTML = `
    <div class="page-container">
      <h1 class="section-title" style="margin-bottom: 1.5rem;">إتمام الطلب</h1>
      <div class="checkout-layout">
        <div class="card checkout-form">
          <h2>بيانات التوصيل</h2>
          <div id="checkout-error"></div>
          <form onsubmit="submitOrder(event)">
            <div class="form-group">
              <label>الاسم الكامل</label>
              <input type="text" id="customer-name" class="input" placeholder="أدخل اسمك الكامل" required>
            </div>
            <div class="form-group">
              <label>رقم الهاتف</label>
              <input type="tel" id="customer-phone" class="input" placeholder="01xxxxxxxxx" required>
            </div>
            <div class="form-group">
              <label>عنوان التوصيل</label>
              <textarea id="customer-address" class="input textarea" placeholder="أدخل عنوان التوصيل بالتفصيل" required></textarea>
            </div>
            <button type="submit" class="btn btn-primary" style="width: 100%; padding: 0.75rem;" id="submit-order-btn">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20">
                <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              تأكيد الطلب
            </button>
          </form>
        </div>
        <div class="card order-summary">
          <h2>ملخص الطلب</h2>
          <div style="max-height: 16rem; overflow-y: auto;">
            ${cart.map(item => `
              <div class="summary-row">
                <span>${item.product.name} × ${item.qty}</span>
                <span>${item.product.price * item.qty} ج.م</span>
              </div>
            `).join('')}
          </div>
          <div class="summary-divider"></div>
          <div class="summary-row"><span>المجموع الفرعي</span><span>${total} ج.م</span></div>
          <div class="summary-row free"><span>الشحن</span><span>مجاني</span></div>
          <div class="summary-divider"></div>
          <div class="summary-total"><span>الإجمالي</span><span>${total} ج.م</span></div>
        </div>
      </div>
    </div>
  `;
}

async function submitOrder(e) {
  e.preventDefault();
  
  const name = document.getElementById('customer-name').value.trim();
  const phone = document.getElementById('customer-phone').value.trim();
  const address = document.getElementById('customer-address').value.trim();
  const errorDiv = document.getElementById('checkout-error');
  const btn = document.getElementById('submit-order-btn');
  
  if (!name || !phone || !address) {
    errorDiv.innerHTML = '<div class="error-message">يرجى ملء جميع الحقول</div>';
    return;
  }
  
  btn.disabled = true;
  btn.innerHTML = '<span class="spinner"></span> جاري إنشاء الطلب...';
  
  try {
    const order = await api.createOrder({
      customerName: name,
      customerPhone: phone,
      customerAddress: address
    });
    await api.clearCart();
    window.orderId = order.id;
    window.orderSuccess = true;
    currentPage = 'order-details';
    renderCustomerPage();
  } catch (err) {
    errorDiv.innerHTML = `<div class="error-message">${err.message}</div>`;
    btn.disabled = false;
    btn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20">
      <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg> تأكيد الطلب`;
  }
}

// Orders Page
async function renderOrders(content) {
  content.innerHTML = `<div class="page-container"><div class="skeleton" style="height: 200px; border-radius: 1rem;"></div></div>`;
  
  try {
    orders = await api.getOrders();
    
    if (orders.length === 0) {
      content.innerHTML = `
        <div class="page-container">
          <div class="card empty-state" style="max-width: 32rem; margin: 0 auto;">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
            </svg>
            <h3>لا توجد طلبات</h3>
            <p>لم تقم بأي طلبات بعد</p>
            <button class="btn btn-primary" onclick="navigate('products')">تصفح المنتجات</button>
          </div>
        </div>
      `;
      return;
    }
    
    content.innerHTML = `
      <div class="page-container">
        <h1 class="section-title" style="margin-bottom: 1.5rem;">طلباتي</h1>
        <div class="orders-list">
          ${orders.map(order => renderOrderCard(order)).join('')}
        </div>
      </div>
    `;
  } catch (e) {
    content.innerHTML = '<div class="page-container"><p class="error-message">فشل تحميل الطلبات</p></div>';
  }
}

function renderOrderCard(order) {
  const statusConfig = {
    pending: { label: 'قيد الانتظار', class: 'badge-warning' },
    processing: { label: 'قيد التجهيز', class: 'badge-info' },
    shipped: { label: 'تم الشحن', class: 'badge-info' },
    delivered: { label: 'تم التوصيل', class: 'badge-success' },
    cancelled: { label: 'ملغي', class: 'badge-danger' }
  };
  const status = statusConfig[order.status] || statusConfig.pending;
  const date = new Date(order.createdAt).toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' });
  
  return `
    <a class="card order-card" onclick="viewOrder(${order.id})">
      <div class="order-header">
        <div class="order-id">
          <span>طلب #${order.id}</span>
          <span class="badge ${status.class}">${status.label}</span>
        </div>
        <span class="order-date">${date}</span>
      </div>
      <div class="order-footer">
        <span class="order-info">${order.items.length} منتج • ${order.customerName}</span>
        <span class="order-total">${order.total} ج.م</span>
      </div>
    </a>
  `;
}

function viewOrder(id) {
  window.orderId = id;
  window.orderSuccess = false;
  currentPage = 'order-details';
  renderCustomerPage();
}

// Order Details Page
async function renderOrderDetails(content) {
  content.innerHTML = `<div class="page-container"><div class="skeleton" style="height: 300px; border-radius: 1rem;"></div></div>`;
  
  try {
    const order = await api.getOrder(window.orderId);
    const statusConfig = {
      pending: { label: 'قيد الانتظار', class: 'badge-warning' },
      processing: { label: 'قيد التجهيز', class: 'badge-info' },
      shipped: { label: 'تم الشحن', class: 'badge-info' },
      delivered: { label: 'تم التوصيل', class: 'badge-success' },
      cancelled: { label: 'ملغي', class: 'badge-danger' }
    };
    const status = statusConfig[order.status] || statusConfig.pending;
    const date = new Date(order.createdAt).toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    const itemCount = order.items.reduce((sum, item) => sum + item.qty, 0);
    
    content.innerHTML = `
      <div class="page-container">
        ${window.orderSuccess ? `
          <div class="card success-banner">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div>
              <h2>تم إنشاء الطلب بنجاح!</h2>
              <p>سيتم التواصل معك قريباً لتأكيد الطلب</p>
            </div>
          </div>
        ` : ''}
        <nav class="breadcrumb">
          <a href="#" onclick="navigate('home')">الرئيسية</a>
          <span>/</span>
          <a href="#" onclick="navigate('orders')">طلباتي</a>
          <span>/</span>
          <span>طلب #${order.id}</span>
        </nav>
        <div class="order-details-layout">
          <div class="order-details-main">
            <div class="card order-section">
              <div style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 1rem; margin-bottom: 1rem;">
                <h1 style="font-size: 1.5rem; font-weight: 700;">طلب #${order.id}</h1>
                <span class="badge ${status.class}">${status.label}</span>
              </div>
              <p style="font-size: 0.875rem; color: var(--text-muted);">تاريخ الطلب: ${date}</p>
            </div>
            <div class="card order-section">
              <h2>المنتجات</h2>
              <div class="order-items">
                ${order.items.map(item => `
                  <div class="order-item">
                    <div class="order-item-info">
                      <div class="order-item-image">
                        ${item.product.image 
                          ? `<img src="${item.product.image}" alt="${item.product.name}">` 
                          : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                              <path stroke-linecap="round" stroke-linejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                            </svg>`
                        }
                      </div>
                      <div>
                        <p class="order-item-name">${item.product.name}</p>
                        <p class="order-item-qty">${item.product.price} ج.م × ${item.qty}</p>
                      </div>
                    </div>
                    <span class="order-item-price">${item.product.price * item.qty} ج.م</span>
                  </div>
                `).join('')}
              </div>
            </div>
            <div class="card order-section">
              <h2>بيانات التوصيل</h2>
              <div class="customer-info">
                <div class="info-row"><span class="info-label">الاسم</span><span class="info-value">${order.customerName}</span></div>
                <div class="info-row"><span class="info-label">الهاتف</span><span class="info-value">${order.customerPhone}</span></div>
                <div class="info-row"><span class="info-label">العنوان</span><span class="info-value">${order.customerAddress}</span></div>
              </div>
            </div>
          </div>
          <div class="card order-summary">
            <h2>ملخص الطلب</h2>
            <div class="summary-row"><span>عدد المنتجات</span><span>${itemCount} منتج</span></div>
            <div class="summary-row"><span>المجموع الفرعي</span><span>${order.total} ج.م</span></div>
            <div class="summary-row free"><span>الشحن</span><span>مجاني</span></div>
            <div class="summary-divider"></div>
            <div class="summary-total"><span>الإجمالي</span><span>${order.total} ج.م</span></div>
            <button class="btn btn-secondary" style="width: 100%; margin-top: 1.5rem;" onclick="navigate('orders')">العودة للطلبات</button>
          </div>
        </div>
      </div>
    `;
    window.orderSuccess = false;
  } catch (e) {
    navigate('orders');
  }
}

// Merchant Pages
async function renderMerchantPage() {
  const content = document.getElementById('merchant-content');
  
  switch (currentMerchantPage) {
    case 'dashboard':
      await renderDashboard(content);
      break;
    case 'm-products':
      await renderMerchantProducts(content);
      break;
    case 'm-orders':
      await renderMerchantOrders(content);
      break;
  }
}

async function renderDashboard(content) {
  content.innerHTML = `<div class="skeleton" style="height: 200px; border-radius: 1rem;"></div>`;
  
  try {
    const [prods, ords] = await Promise.all([api.getProducts(), api.getOrders()]);
    products = prods;
    orders = ords;
    
    const pendingOrders = orders.filter(o => o.status === 'pending').length;
    const totalRevenue = orders.filter(o => o.status === 'delivered').reduce((sum, o) => sum + o.total, 0);
    
    content.innerHTML = `
      <div class="dashboard-stats">
        <div class="card stat-card">
          <div class="stat-icon blue">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
          </div>
          <div class="stat-value">${products.length}</div>
          <div class="stat-label">المنتجات</div>
        </div>
        <div class="card stat-card">
          <div class="stat-icon green">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
            </svg>
          </div>
          <div class="stat-value">${orders.length}</div>
          <div class="stat-label">الطلبات</div>
        </div>
        <div class="card stat-card">
          <div class="stat-icon yellow">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div class="stat-value">${pendingOrders}</div>
          <div class="stat-label">طلبات معلقة</div>
        </div>
        <div class="card stat-card">
          <div class="stat-icon purple">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div class="stat-value">${totalRevenue} ج.م</div>
          <div class="stat-label">الإيرادات</div>
        </div>
      </div>
      <div class="section-header">
        <h2 class="section-title">أحدث الطلبات</h2>
        <button class="btn btn-secondary" onclick="navigateMerchant('m-orders')">عرض الكل</button>
      </div>
      <div class="merchant-orders-list">
        ${orders.slice(0, 3).map(order => renderMerchantOrderCard(order)).join('') || '<p style="color: var(--text-muted);">لا توجد طلبات</p>'}
      </div>
    `;
  } catch (e) {
    content.innerHTML = '<p class="error-message">فشل تحميل البيانات</p>';
  }
}

// Merchant Products
async function renderMerchantProducts(content) {
  content.innerHTML = `<div class="skeleton" style="height: 200px; border-radius: 1rem;"></div>`;
  
  try {
    products = await api.getProducts();
    
    content.innerHTML = `
      <div class="section-header">
        <div>
          <h2 class="section-title">المنتجات</h2>
          <p class="section-subtitle">إدارة منتجات المتجر</p>
        </div>
        <button class="btn btn-primary" onclick="openProductModal()">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
          </svg>
          إضافة منتج
        </button>
      </div>
      ${products.length === 0 ? `
        <div class="card empty-state">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
          </svg>
          <h3>لا توجد منتجات</h3>
          <button class="btn btn-primary" onclick="openProductModal()">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="20" height="20">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            إضافة منتج
          </button>
        </div>
      ` : `
        <div class="merchant-products-grid">
          ${products.map(p => `
            <div class="card merchant-product-card">
              <div class="merchant-product-image">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
              </div>
              <div class="merchant-product-header">
                <span class="merchant-product-name">${p.name}</span>
                ${p.category ? `<span class="badge badge-info">${p.category}</span>` : ''}
              </div>
              <p class="merchant-product-price">${p.price} ج.م</p>
              ${p.stock !== undefined ? `<p class="merchant-product-stock">المخزون: ${p.stock}</p>` : ''}
              <div class="merchant-product-actions">
                <button class="btn btn-secondary" onclick="editProduct(${p.id})">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                  تعديل
                </button>
                <button class="btn btn-danger" onclick="deleteProduct(${p.id})">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
            </div>
          `).join('')}
        </div>
      `}
    `;
  } catch (e) {
    content.innerHTML = '<p class="error-message">فشل تحميل المنتجات</p>';
  }
}

// Product Modal
function openProductModal(product = null) {
  const modal = document.getElementById('product-modal');
  const title = document.getElementById('modal-title');
  
  if (product) {
    title.textContent = 'تعديل المنتج';
    document.getElementById('product-id').value = product.id;
    document.getElementById('product-name').value = product.name;
    document.getElementById('product-price').value = product.price;
    document.getElementById('product-stock').value = product.stock || '';
    document.getElementById('product-category').value = product.category || '';
    document.getElementById('product-description').value = product.description || '';
  } else {
    title.textContent = 'إضافة منتج جديد';
    document.getElementById('product-form').reset();
    document.getElementById('product-id').value = '';
  }
  
  modal.classList.remove('hidden');
}

function closeProductModal() {
  document.getElementById('product-modal').classList.add('hidden');
}

async function editProduct(id) {
  const product = products.find(p => p.id === id);
  if (product) openProductModal(product);
}

async function deleteProduct(id) {
  if (!confirm('هل أنت متأكد من حذف هذا المنتج؟')) return;
  await api.deleteProduct(id);
  renderMerchantProducts(document.getElementById('merchant-content'));
}

async function saveProduct(e) {
  e.preventDefault();
  
  const id = document.getElementById('product-id').value;
  const data = {
    name: document.getElementById('product-name').value,
    price: Number(document.getElementById('product-price').value),
    stock: document.getElementById('product-stock').value ? Number(document.getElementById('product-stock').value) : undefined,
    category: document.getElementById('product-category').value || undefined,
    description: document.getElementById('product-description').value || undefined
  };
  
  if (id) {
    await api.updateProduct(Number(id), data);
  } else {
    await api.createProduct(data);
  }
  
  closeProductModal();
  renderMerchantProducts(document.getElementById('merchant-content'));
}

// Merchant Orders
async function renderMerchantOrders(content) {
  content.innerHTML = `<div class="skeleton" style="height: 200px; border-radius: 1rem;"></div>`;
  
  try {
    orders = await api.getOrders();
    
    content.innerHTML = `
      <div class="section-header">
        <div>
          <h2 class="section-title">الطلبات</h2>
          <p class="section-subtitle">إدارة طلبات العملاء</p>
        </div>
      </div>
      ${orders.length === 0 ? `
        <div class="card empty-state">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
          </svg>
          <h3>لا توجد طلبات</h3>
        </div>
      ` : `
        <div class="merchant-orders-list">
          ${orders.map(order => renderMerchantOrderCard(order)).join('')}
        </div>
      `}
    `;
  } catch (e) {
    content.innerHTML = '<p class="error-message">فشل تحميل الطلبات</p>';
  }
}

function renderMerchantOrderCard(order) {
  const statusConfig = {
    pending: { label: 'قيد الانتظار', class: 'badge-warning' },
    processing: { label: 'قيد التجهيز', class: 'badge-info' },
    shipped: { label: 'تم الشحن', class: 'badge-info' },
    delivered: { label: 'تم التوصيل', class: 'badge-success' },
    cancelled: { label: 'ملغي', class: 'badge-danger' }
  };
  const status = statusConfig[order.status] || statusConfig.pending;
  const date = new Date(order.createdAt).toLocaleDateString('ar-EG');
  
  return `
    <div class="card merchant-order-card">
      <div class="merchant-order-header">
        <div class="merchant-order-id">
          <span>طلب #${order.id}</span>
          <span class="badge ${status.class}">${status.label}</span>
        </div>
        <select class="input status-select" onchange="updateOrderStatus(${order.id}, this.value)">
          <option value="pending" ${order.status === 'pending' ? 'selected' : ''}>قيد الانتظار</option>
          <option value="processing" ${order.status === 'processing' ? 'selected' : ''}>قيد التجهيز</option>
          <option value="shipped" ${order.status === 'shipped' ? 'selected' : ''}>تم الشحن</option>
          <option value="delivered" ${order.status === 'delivered' ? 'selected' : ''}>تم التوصيل</option>
          <option value="cancelled" ${order.status === 'cancelled' ? 'selected' : ''}>ملغي</option>
        </select>
      </div>
      <div class="merchant-order-info">
        <div>
          <p>العميل</p>
          <span>${order.customerName}</span><br>
          <span style="color: var(--text-muted);">${order.customerPhone}</span>
        </div>
        <div>
          <p>العنوان</p>
          <span>${order.customerAddress}</span>
        </div>
      </div>
      <div class="merchant-order-footer">
        <span class="merchant-order-date">${date}</span>
        <span class="merchant-order-total">${order.total} ج.م</span>
      </div>
    </div>
  `;
}

async function updateOrderStatus(orderId, status) {
  await api.updateOrderStatus(orderId, status);
  // Refresh the current page
  if (currentMerchantPage === 'dashboard') {
    renderDashboard(document.getElementById('merchant-content'));
  } else {
    renderMerchantOrders(document.getElementById('merchant-content'));
  }
}

// Utility Functions
function renderSkeletons(count) {
  return Array(count).fill(`
    <div class="card skeleton-card">
      <div class="skeleton skeleton-image"></div>
      <div class="skeleton skeleton-text"></div>
      <div class="skeleton skeleton-text short"></div>
      <div class="skeleton skeleton-btn"></div>
    </div>
  `).join('');
}
