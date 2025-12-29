// Local Storage API - No Server Required

const STORAGE_KEYS = {
  products: 'souq_products',
  cart: 'souq_cart',
  orders: 'souq_orders'
};

// Default products
const defaultProducts = [
  { id: 1, name: 'تيشيرت قطن', price: 120, category: 'ملابس', description: 'تيشيرت قطن 100% مريح وعملي', stock: 50 },
  { id: 2, name: 'حذاء رياضي', price: 450, category: 'أحذية', description: 'حذاء رياضي خفيف ومريح للجري', stock: 30 },
  { id: 3, name: 'نظارة شمس', price: 300, category: 'إكسسوارات', description: 'نظارة شمس أنيقة بحماية UV', stock: 25 },
  { id: 4, name: 'ساعة يد كلاسيك', price: 850, category: 'إكسسوارات', description: 'ساعة يد أنيقة بتصميم كلاسيكي', stock: 15 },
  { id: 5, name: 'حقيبة ظهر', price: 280, category: 'حقائب', description: 'حقيبة ظهر عملية للاستخدام اليومي', stock: 40 },
  { id: 6, name: 'قميص رسمي', price: 220, category: 'ملابس', description: 'قميص رسمي أنيق للمناسبات', stock: 35 },
];

// Initialize data
function initData() {
  if (!localStorage.getItem(STORAGE_KEYS.products)) {
    localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(defaultProducts));
  }
  if (!localStorage.getItem(STORAGE_KEYS.cart)) {
    localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify([]));
  }
  if (!localStorage.getItem(STORAGE_KEYS.orders)) {
    localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify([]));
  }
}

initData();

// Helper functions
function getData(key) {
  return JSON.parse(localStorage.getItem(key) || '[]');
}

function setData(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

function getNextId(items) {
  return items.length > 0 ? Math.max(...items.map(i => i.id)) + 1 : 1;
}

// API - Returns data directly (not wrapped in objects)
const api = {
  // Products
  getProducts() {
    return Promise.resolve(getData(STORAGE_KEYS.products));
  },

  getProduct(id) {
    const products = getData(STORAGE_KEYS.products);
    const product = products.find(p => p.id === Number(id));
    if (!product) return Promise.reject(new Error('المنتج غير موجود'));
    return Promise.resolve(product);
  },

  createProduct(data) {
    const products = getData(STORAGE_KEYS.products);
    const newProduct = {
      id: getNextId(products),
      name: data.name,
      price: Number(data.price),
      description: data.description || '',
      category: data.category || '',
      stock: Number(data.stock) || 0,
      createdAt: new Date().toISOString()
    };
    products.push(newProduct);
    setData(STORAGE_KEYS.products, products);
    return Promise.resolve(newProduct);
  },

  updateProduct(id, data) {
    const products = getData(STORAGE_KEYS.products);
    const index = products.findIndex(p => p.id === Number(id));
    if (index === -1) return Promise.reject(new Error('المنتج غير موجود'));
    
    if (data.price) data.price = Number(data.price);
    if (data.stock) data.stock = Number(data.stock);
    products[index] = { ...products[index], ...data };
    setData(STORAGE_KEYS.products, products);
    return Promise.resolve(products[index]);
  },

  deleteProduct(id) {
    let products = getData(STORAGE_KEYS.products);
    const before = products.length;
    products = products.filter(p => p.id !== Number(id));
    if (products.length === before) return Promise.reject(new Error('المنتج غير موجود'));
    
    setData(STORAGE_KEYS.products, products);
    let cart = getData(STORAGE_KEYS.cart);
    cart = cart.filter(c => c.productId !== Number(id));
    setData(STORAGE_KEYS.cart, cart);
    return Promise.resolve(true);
  },

  // Cart - Returns array of { product, qty }
  getCart() {
    const cart = getData(STORAGE_KEYS.cart);
    const products = getData(STORAGE_KEYS.products);
    return Promise.resolve(cart.map(c => {
      const product = products.find(p => p.id === c.productId);
      return product ? { product, qty: c.qty } : null;
    }).filter(Boolean));
  },

  addToCart(productId, qty = 1) {
    const products = getData(STORAGE_KEYS.products);
    const product = products.find(p => p.id === Number(productId));
    if (!product) return Promise.reject(new Error('المنتج غير موجود'));

    const cart = getData(STORAGE_KEYS.cart);
    const idx = cart.findIndex(c => c.productId === Number(productId));
    if (idx > -1) {
      cart[idx].qty += qty;
    } else {
      cart.push({ productId: Number(productId), qty });
    }
    setData(STORAGE_KEYS.cart, cart);
    return this.getCart();
  },

  updateCartItem(productId, qty) {
    let cart = getData(STORAGE_KEYS.cart);
    const idx = cart.findIndex(c => c.productId === Number(productId));
    if (idx === -1) return Promise.reject(new Error('العنصر غير موجود في السلة'));

    if (qty > 0) {
      cart[idx].qty = qty;
    } else {
      cart = cart.filter(c => c.productId !== Number(productId));
    }
    setData(STORAGE_KEYS.cart, cart);
    return this.getCart();
  },

  removeFromCart(productId) {
    let cart = getData(STORAGE_KEYS.cart);
    cart = cart.filter(c => c.productId !== Number(productId));
    setData(STORAGE_KEYS.cart, cart);
    return this.getCart();
  },

  clearCart() {
    setData(STORAGE_KEYS.cart, []);
    return Promise.resolve(true);
  },

  // Orders
  getOrders() {
    return Promise.resolve(getData(STORAGE_KEYS.orders));
  },

  getOrder(id) {
    const orders = getData(STORAGE_KEYS.orders);
    const order = orders.find(o => o.id === Number(id));
    if (!order) return Promise.reject(new Error('الطلب غير موجود'));
    return Promise.resolve(order);
  },

  createOrder(customerData) {
    const cart = getData(STORAGE_KEYS.cart);
    const products = getData(STORAGE_KEYS.products);
    
    if (cart.length === 0) return Promise.reject(new Error('السلة فارغة'));
    if (!customerData.customerName || !customerData.customerPhone || !customerData.customerAddress) {
      return Promise.reject(new Error('يرجى ملء جميع البيانات المطلوبة'));
    }

    const cartItems = cart.map(c => {
      const product = products.find(p => p.id === c.productId);
      return product ? { product, qty: c.qty } : null;
    }).filter(Boolean);

    const total = cartItems.reduce((sum, item) => sum + item.product.price * item.qty, 0);
    const orders = getData(STORAGE_KEYS.orders);

    const order = {
      id: getNextId(orders),
      items: cartItems,
      total,
      status: 'pending',
      customerName: customerData.customerName,
      customerPhone: customerData.customerPhone,
      customerAddress: customerData.customerAddress,
      createdAt: new Date().toISOString()
    };

    orders.push(order);
    setData(STORAGE_KEYS.orders, orders);
    setData(STORAGE_KEYS.cart, []);
    return Promise.resolve(order);
  },

  updateOrderStatus(id, status) {
    const orders = getData(STORAGE_KEYS.orders);
    const index = orders.findIndex(o => o.id === Number(id));
    if (index === -1) return Promise.reject(new Error('الطلب غير موجود'));

    const validStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) return Promise.reject(new Error('حالة غير صالحة'));

    orders[index].status = status;
    setData(STORAGE_KEYS.orders, orders);
    return Promise.resolve(orders[index]);
  },

  getCategories() {
    const products = getData(STORAGE_KEYS.products);
    const categories = [...new Set(products.map(p => p.category).filter(Boolean))];
    return Promise.resolve(categories.map((name, id) => ({ id: id + 1, name })));
  }
};


// Auth API
const authApi = {
  getUsers() {
    return JSON.parse(localStorage.getItem('souq_users') || '[]');
  },

  saveUsers(users) {
    localStorage.setItem('souq_users', JSON.stringify(users));
  },

  getCurrentUser() {
    const userId = localStorage.getItem('souq_current_user');
    if (!userId) return null;
    const users = this.getUsers();
    return users.find(u => u.id === Number(userId)) || null;
  },

  register(name, email, password, role) {
    const users = this.getUsers();
    
    if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
      return Promise.reject(new Error('البريد الإلكتروني مستخدم بالفعل'));
    }

    const newUser = {
      id: users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1,
      name,
      email: email.toLowerCase(),
      password,
      role,
      createdAt: new Date().toISOString()
    };

    users.push(newUser);
    this.saveUsers(users);
    localStorage.setItem('souq_current_user', newUser.id);
    
    return Promise.resolve(newUser);
  },

  login(email, password) {
    const users = this.getUsers();
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
    
    if (!user) {
      return Promise.reject(new Error('البريد الإلكتروني أو كلمة المرور غير صحيحة'));
    }

    localStorage.setItem('souq_current_user', user.id);
    return Promise.resolve(user);
  },

  logout() {
    localStorage.removeItem('souq_current_user');
    return Promise.resolve(true);
  },

  isLoggedIn() {
    return !!localStorage.getItem('souq_current_user');
  }
};
