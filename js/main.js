
function formatPrice(price) {
  return new Intl.NumberFormat('ru-RU').format(price) + ' руб.';
}

function calculateDiscount(price, discountPercent) {
  return price * discountPercent / 100;
}

function calculateFinalPrice(price, discountPercent) {
  return price - calculateDiscount(price, discountPercent);
}

function getProductStatus(product) {
  return product.inStock ? 'В наличии' : 'Нет в наличии';
}

function createProductSummary(product) {
  return `${product.title}. ${product.description} Цена: ${formatPrice(product.price)}. Статус: ${getProductStatus(product)}.`;
}

function findProductById(id) {
  return PRODUCT_LIST.find((product) => product.id === Number(id));
}

function findProductByName(name) {
  const search = name.trim().toLowerCase();

  return PRODUCT_LIST.find((product) =>
    product.title.toLowerCase().includes(search)
  );
}

function getProductsStatistics(products) {
  return products.reduce((statistics, product) => {
    statistics.count++;
    statistics.totalPrice += product.price;

    if (product.inStock) {
      statistics.available++;
    } else {
      statistics.unavailable++;
    }

    return statistics;
  }, {
    count: 0,
    totalPrice: 0,
    available: 0,
    unavailable: 0
  });
}

const orderDialog = document.getElementById('order-dialog');
const orderButtons = document.querySelectorAll('.product-card__button');
const closeDialogButton = document.getElementById('close-order-dialog');
const selectedProductInput = document.getElementById('selected-product');
const orderForm = document.getElementById('order-form');
const successMessage = document.getElementById('success-message');

if (orderDialog && orderButtons.length) {
  orderButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const productName = button.dataset.product;

      if (selectedProductInput) {
        selectedProductInput.value = productName;
      }

      orderDialog.showModal();
    });
  });
}

if (closeDialogButton && orderDialog) {
  closeDialogButton.addEventListener('click', () => {
    orderDialog.close();
  });
}

if (orderForm) {
  const submitButton = orderForm.querySelector('[type="submit"]');

  const validationFields = [
    {
      id: 'order-name',
      message: 'Введите имя минимум из 2 символов.'
    },
    {
      id: 'order-email',
      message: 'Введите корректный E-mail.'
    },
    {
      id: 'order-phone',
      message: 'Введите корректный номер телефона из 11 цифр.'
    },
    {
      id: 'order-topic',
      message: 'Выберите тему заявки.'
    },
    {
      id: 'order-agreement',
      message: 'Необходимо согласиться на обработку данных.'
    }
  ];

  function getErrorElement(field, input) {
    let error = orderForm.querySelector(`#${field.id}-error`);

    if (!error) {
      error = document.createElement('small');
      error.id = `${field.id}-error`;
      error.className = 'field-error';
      input.insertAdjacentElement('afterend', error);
    }

    return error;
  }

  function getFieldError(field, input) {
    if (input.type === 'checkbox' && !input.checked) {
      return field.message;
    }

    if (input.value.trim() === '' && input.required) {
      return 'Заполните это поле.';
    }

    if (input.id === 'order-name' && input.value.trim().length < 2) {
      return field.message;
    }

    if (input.type === 'email' && input.validity.typeMismatch) {
      return field.message;
    }

    if (input.id === 'order-phone') {
      const digits = input.value.replace(/\D/g, '');

      if (digits.length !== 11 || !['7', '8'].includes(digits[0])) {
        return field.message;
      }
    }

    if (input.id !== 'order-phone' && input.validity.patternMismatch) {
      return field.message;
    }

    return '';
  }

  function validateField(field) {
    const input = orderForm.querySelector(`#${field.id}`);

    if (!input) {
      return true;
    }

    const error = getErrorElement(field, input);
    const message = getFieldError(field, input);
    const isValid = message === '';

    error.textContent = message;
    error.hidden = isValid;

    if (isValid) {
      input.removeAttribute('aria-invalid');
    } else {
      input.setAttribute('aria-invalid', 'true');
    }

    return isValid;
  }

  function validateForm() {
    let isFormValid = true;
    let firstInvalidField = null;

    validationFields.forEach((field) => {
      const isValid = validateField(field);

      if (!isValid) {
        isFormValid = false;

        if (!firstInvalidField) {
          firstInvalidField = orderForm.querySelector(`#${field.id}`);
        }
      }
    });

    if (firstInvalidField) {
      firstInvalidField.focus();
    }

    return isFormValid;
  }

  validationFields.forEach((field) => {
    const input = orderForm.querySelector(`#${field.id}`);

    if (input) {
      const eventName = input.type === 'checkbox' || input.tagName === 'SELECT'
        ? 'change'
        : 'input';

      input.addEventListener(eventName, () => {
        validateField(field);

        if (successMessage) {
          successMessage.hidden = true;
        }
      });
    }
  });

  orderForm.addEventListener('submit', (event) => {
    event.preventDefault();

    if (submitButton?.disabled) {
      return;
    }

    if (!validateForm()) {
      return;
    }

    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = 'Отправка...';
    }

    setTimeout(() => {
      if (successMessage) {
        successMessage.hidden = false;
        successMessage.textContent = 'Заявка успешно отправлена! Мы свяжемся с вами.';
      }

      orderForm.reset();

      validationFields.forEach((field) => {
        const input = orderForm.querySelector(`#${field.id}`);
        const error = orderForm.querySelector(`#${field.id}-error`);

        if (input) {
          input.removeAttribute('aria-invalid');
        }

        if (error) {
          error.textContent = '';
          error.hidden = true;
        }
      });

      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = 'Отправить заявку';
      }

      if (orderDialog) {
        orderDialog.close();
      }
    }, 700);
  });
}

const scrollTopButton = document.getElementById('scroll-top');

if (scrollTopButton) {
  scrollTopButton.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

const productDetail = document.querySelector('.product-card--detail');

if (productDetail) {
  const params = new URLSearchParams(window.location.search);
  const itemKey = params.get('item') || 'belt';
  const product = PRODUCT_LIST.find((item) => item.key === itemKey);

  if (product) {
    document.title = product.title + ' – PowerShop';

    const crumb = document.querySelector('.breadcrumbs__current:last-of-type');

    if (crumb) {
      crumb.textContent = product.title;
    }

    const img = productDetail.querySelector('.product-card__image');

    if (img) {
      img.src = product.image;
      img.alt = product.alt;
    }

    const title = productDetail.querySelector('.product-card__title');

    if (title) {
      title.textContent = product.title;
    }

    const desc = productDetail.querySelector('.product-card__description');

    if (desc) {
      desc.textContent = product.description;
    }

    const price = productDetail.querySelector('.product-card__price');

    if (price) {
      price.textContent = 'Цена: ' + formatPrice(product.price);
    }

    const button = productDetail.querySelector('.product-card__button');

    if (button) {
      button.dataset.product = product.title;
    }

    const cells = document.querySelectorAll('.product-table tbody tr td:nth-child(2)');

    if (cells.length >= 6) {
      cells[0].textContent = product.category;
      cells[1].textContent = product.material;
      cells[2].textContent = product.size;
      cells[3].textContent = formatPrice(product.price);
      cells[5].textContent = product.warranty;
    }
  }
}

const productsGrid = document.getElementById('products-grid');
const filtersForm = document.getElementById('filters-form');
const productsCount = document.getElementById('products-count');
const emptyMessage = document.getElementById('empty-message');
const favoritesToggle = document.getElementById('favorites-toggle');
const favoritesCount = document.getElementById('favorites-count');

const FAVORITES_STORAGE_KEY = 'powershop-favorites';

let favorites = [];
let showFavoritesOnly = false;

try {
  const savedFavorites = JSON.parse(localStorage.getItem(FAVORITES_STORAGE_KEY));

  if (Array.isArray(savedFavorites)) {
    favorites = savedFavorites.filter((id) =>
      PRODUCT_LIST.some((product) => product.id === Number(id))
    ).map(Number);
  }
} catch {
  favorites = [];
}

function saveFavorites() {
  localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
}

function updateFavoritesInterface() {
  if (favoritesCount) {
    favoritesCount.textContent = favorites.length;
  }

  if (favoritesToggle) {
    favoritesToggle.classList.toggle('is-active', showFavoritesOnly);
    favoritesToggle.setAttribute('aria-pressed', String(showFavoritesOnly));

    const label = favoritesToggle.querySelector('span:nth-child(2)');

    if (label) {
      label.textContent = showFavoritesOnly ? 'Показать все товары' : 'Показать избранное';
    }

    const icon = favoritesToggle.querySelector('span:first-child');

    if (icon) {
      icon.textContent = showFavoritesOnly ? '♥' : '♡';
    }
  }
}

function toggleFavorite(id) {
  const productId = Number(id);

  if (favorites.includes(productId)) {
    favorites = favorites.filter((favoriteId) => favoriteId !== productId);
  } else {
    favorites.push(productId);
  }

  saveFavorites();
  updateFavoritesInterface();
  applyFilters();
}

const cartWidget = document.getElementById('cart-widget');
const cartToggle = document.getElementById('cart-toggle');
const cartPanel = document.getElementById('cart-panel');
const cartCount = document.getElementById('cart-count');
const cartItemsContainer = document.getElementById('cart-items');
const cartEmpty = document.getElementById('cart-empty');
const cartTotal = document.getElementById('cart-total');
const cartClear = document.getElementById('cart-clear');
const cartCheckout = document.querySelector('.cart-checkout');

const CART_STORAGE_KEY = 'powershop-cart';

let cart = [];

try {
  const savedCart = JSON.parse(localStorage.getItem(CART_STORAGE_KEY));

  if (Array.isArray(savedCart)) {
    cart = savedCart.filter((item) => {
      const product = findProductById(item.id);

      return product &&
        product.inStock &&
        Number.isInteger(item.quantity) &&
        item.quantity > 0;
    });
  }
} catch {
  cart = [];
}

function saveCart() {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
}

function getCartQuantity() {
  return cart.reduce((total, item) => total + item.quantity, 0);
}

function getCartTotal() {
  return cart.reduce((total, item) => {
    const product = findProductById(item.id);

    return total + (product ? product.price * item.quantity : 0);
  }, 0);
}

function openCart() {
  if (!cartWidget || !cartToggle || !cartPanel) {
    return;
  }

  cartWidget.classList.add('is-open');
  cartToggle.setAttribute('aria-expanded', 'true');
  cartPanel.setAttribute('aria-hidden', 'false');
}

function closeCart() {
  if (!cartWidget || !cartToggle || !cartPanel) {
    return;
  }

  cartWidget.classList.remove('is-open');
  cartToggle.setAttribute('aria-expanded', 'false');
  cartPanel.setAttribute('aria-hidden', 'true');
}

function renderCart() {
  if (!cartItemsContainer) {
    return;
  }

  cartItemsContainer.replaceChildren();

  const quantity = getCartQuantity();
  const total = getCartTotal();

  if (cartCount) {
    cartCount.textContent = quantity;
  }

  if (cartTotal) {
    cartTotal.textContent = formatPrice(total);
  }

  if (cartEmpty) {
    cartEmpty.hidden = cart.length !== 0;
  }

  if (cartCheckout) {
    cartCheckout.hidden = cart.length === 0;
  }

  if (cartClear) {
    cartClear.hidden = cart.length === 0;
  }

  cart.forEach((item) => {
    const product = findProductById(item.id);

    if (!product) {
      return;
    }

    const cartItem = document.createElement('article');
    cartItem.className = 'cart-item';

    const image = document.createElement('img');
    image.className = 'cart-item__image';
    image.src = product.image;
    image.alt = product.alt;

    const info = document.createElement('div');

    const title = document.createElement('h3');
    title.className = 'cart-item__title';
    title.textContent = product.title;

    const price = document.createElement('p');
    price.className = 'cart-item__price';
    price.textContent = formatPrice(product.price * item.quantity);

    const controls = document.createElement('div');
    controls.className = 'cart-item__controls';

    const decreaseButton = document.createElement('button');
    decreaseButton.className = 'cart-item__quantity-button';
    decreaseButton.type = 'button';
    decreaseButton.dataset.action = 'decrease';
    decreaseButton.dataset.id = product.id;
    decreaseButton.textContent = '−';
    decreaseButton.setAttribute('aria-label', 'Уменьшить количество');

    const quantityText = document.createElement('span');
    quantityText.className = 'cart-item__quantity';
    quantityText.textContent = item.quantity;

    const increaseButton = document.createElement('button');
    increaseButton.className = 'cart-item__quantity-button';
    increaseButton.type = 'button';
    increaseButton.dataset.action = 'increase';
    increaseButton.dataset.id = product.id;
    increaseButton.textContent = '+';
    increaseButton.setAttribute('aria-label', 'Увеличить количество');

    const removeButton = document.createElement('button');
    removeButton.className = 'cart-item__remove';
    removeButton.type = 'button';
    removeButton.dataset.action = 'remove';
    removeButton.dataset.id = product.id;
    removeButton.textContent = '×';
    removeButton.setAttribute('aria-label', 'Удалить товар');

    controls.append(decreaseButton, quantityText, increaseButton);
    info.append(title, price, controls);
    cartItem.append(image, info, removeButton);
    cartItemsContainer.append(cartItem);
  });
}

function addToCart(id) {
  const product = findProductById(id);

  if (!product || !product.inStock) {
    return;
  }

  const cartItem = cart.find((item) => item.id === product.id);

  if (cartItem) {
    cartItem.quantity++;
  } else {
    cart.push({
      id: product.id,
      quantity: 1
    });
  }

  saveCart();
  renderCart();
  openCart();
}

function changeCartQuantity(id, action) {
  const item = cart.find((cartItem) => cartItem.id === Number(id));

  if (!item) {
    return;
  }

  if (action === 'increase') {
    item.quantity++;
  }

  if (action === 'decrease') {
    item.quantity--;
  }

  if (action === 'remove' || item.quantity <= 0) {
    cart = cart.filter((cartItem) => cartItem.id !== Number(id));
  }

  saveCart();
  renderCart();
}

if (cartWidget && cartToggle && cartPanel) {
  cartToggle.addEventListener('click', () => {
    const isOpen = cartWidget.classList.contains('is-open');

    if (isOpen) {
      closeCart();
    } else {
      openCart();
    }
  });

  cartWidget.addEventListener('mouseenter', () => {
    cartToggle.setAttribute('aria-expanded', 'true');
    cartPanel.setAttribute('aria-hidden', 'false');
  });

  cartWidget.addEventListener('mouseleave', () => {
    if (!cartWidget.classList.contains('is-open')) {
      cartToggle.setAttribute('aria-expanded', 'false');
      cartPanel.setAttribute('aria-hidden', 'true');
    }
  });

  document.addEventListener('click', (event) => {
    const clickInsideCart = event.composedPath().includes(cartWidget);

    if (!clickInsideCart) {
      closeCart();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeCart();
    }
  });
}

if (cartItemsContainer) {
  cartItemsContainer.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-action]');

    if (!button) {
      return;
    }

    changeCartQuantity(button.dataset.id, button.dataset.action);
  });
}

if (cartClear) {
  cartClear.addEventListener('click', () => {
    cart = [];
    saveCart();
    renderCart();
  });
}

function createProductCard(product) {
  const card = document.createElement('article');
  card.className = 'product-card';
  card.dataset.id = product.id;
  card.dataset.category = product.categoryId;
  card.dataset.price = product.price;

  const image = document.createElement('img');
  image.className = 'product-card__image';
  image.src = product.image;
  image.alt = product.alt;

  const favoriteButton = document.createElement('button');
  favoriteButton.className = 'favorite-button';
  favoriteButton.type = 'button';
  favoriteButton.dataset.favoriteId = product.id;
  favoriteButton.classList.toggle('is-active', favorites.includes(product.id));
  favoriteButton.setAttribute('aria-pressed', String(favorites.includes(product.id)));
  favoriteButton.setAttribute('aria-label', favorites.includes(product.id) ? 'Убрать из избранного' : 'Добавить в избранное');
  favoriteButton.textContent = favorites.includes(product.id) ? '♥' : '♡';

  const title = document.createElement('h3');
  title.className = 'product-card__title';
  title.textContent = product.title;

  const description = document.createElement('p');
  description.className = 'product-card__description';
  description.textContent = product.description;

  const price = document.createElement('p');
  price.className = 'product-card__price';
  price.textContent = 'Цена: ' + formatPrice(product.price);

  const status = document.createElement('p');
  status.className = 'product-card__status';
  status.textContent = getProductStatus(product);

  const link = document.createElement('a');
  link.className = 'button button--secondary product-card__button';
  link.href = `product.html?item=${encodeURIComponent(product.key)}`;
  link.textContent = 'Подробнее';

  const addButton = document.createElement('button');
  addButton.className = 'cart-add-button';
  addButton.type = 'button';
  addButton.dataset.id = product.id;
  addButton.textContent = product.inStock ? 'Добавить в корзину' : 'Нет в наличии';
  addButton.disabled = !product.inStock;

  card.append(favoriteButton, image, title, description, price, status, link, addButton);

  return card;
}

function renderProducts(products) {
  if (!productsGrid) {
    return;
  }

  productsGrid.replaceChildren();

  products.forEach((product) => {
    const card = createProductCard(product);
    productsGrid.append(card);
  });

  updateFavoritesInterface();

  if (productsCount) {
    const statistics = getProductsStatistics(products);

    productsCount.textContent =
      `Найдено товаров: ${statistics.count} из ${PRODUCT_LIST.length}. ` +
      `В наличии: ${statistics.available}. ` +
      `Нет в наличии: ${statistics.unavailable}. ` +
      `Общая стоимость: ${formatPrice(statistics.totalPrice)}.`;
  }

  if (emptyMessage) {
    emptyMessage.hidden = products.length !== 0;
    emptyMessage.textContent = showFavoritesOnly && favorites.length === 0
      ? 'В избранном пока нет товаров. Нажмите на сердечко на понравившемся товаре.'
      : showFavoritesOnly
        ? 'В избранном пока нет товаров, подходящих под выбранные фильтры.'
        : 'По вашему запросу товары не найдены.';
  }
}

function applyFilters() {
  if (!filtersForm || !productsGrid) {
    return;
  }

  const searchInput = document.getElementById('product-search');
  const categoryFilter = document.getElementById('category-filter');
  const stockFilter = document.getElementById('stock-filter');
  const priceFromInput = document.getElementById('price-from');
  const priceToInput = document.getElementById('price-to');
  const sortSelect = document.getElementById('sort-select');

  const search = searchInput.value.trim().toLowerCase();
  const category = categoryFilter.value;
  const stock = stockFilter.value;
  const priceFrom = priceFromInput.value === ''
    ? 0
    : Number(priceFromInput.value);
  const priceTo = priceToInput.value === ''
    ? Infinity
    : Number(priceToInput.value);
  const sort = sortSelect.value;

  let filteredProducts = PRODUCT_LIST.filter((product) => {
    const searchMatches =
      product.title.toLowerCase().includes(search) ||
      String(product.id) === search;

    const categoryMatches =
      category === '' || product.category === category;

    const stockMatches =
      stock === '' ||
      (stock === 'available' && product.inStock) ||
      (stock === 'unavailable' && !product.inStock);

    const priceMatches =
      product.price >= priceFrom && product.price <= priceTo;

    const favoriteMatches = !showFavoritesOnly || favorites.includes(product.id);

    return searchMatches && categoryMatches && stockMatches && priceMatches && favoriteMatches;
  });

  filteredProducts = filteredProducts.sort((a, b) => {
    switch (sort) {
      case 'price-asc':
        return a.price - b.price;
      case 'price-desc':
        return b.price - a.price;
      case 'title-asc':
        return a.title.localeCompare(b.title, 'ru');
      case 'title-desc':
        return b.title.localeCompare(a.title, 'ru');
      default:
        return a.id - b.id;
    }
  });

  const productSummaries = filteredProducts.map((product) =>
    createProductSummary(product)
  );

  renderProducts(filteredProducts);

  return productSummaries;
}

if (productsGrid && filtersForm) {
  renderProducts(PRODUCT_LIST);

  productsGrid.addEventListener('click', (event) => {
    const favoriteButton = event.target.closest('.favorite-button');

    if (favoriteButton) {
      toggleFavorite(favoriteButton.dataset.favoriteId);
      return;
    }

    const button = event.target.closest('.cart-add-button');

    if (!button || button.disabled) {
      return;
    }

    addToCart(button.dataset.id);

    const originalText = button.textContent;
    button.textContent = 'Добавлено ✓';

    setTimeout(() => {
      if (button.isConnected) {
        button.textContent = originalText;
      }
    }, 1000);
  });

  filtersForm.addEventListener('submit', (event) => {
    event.preventDefault();
    applyFilters();
  });

  filtersForm.addEventListener('input', applyFilters);
  filtersForm.addEventListener('change', applyFilters);

  filtersForm.addEventListener('reset', () => {
    setTimeout(() => {
      applyFilters();
    }, 0);
  });
}

if (favoritesToggle) {
  favoritesToggle.addEventListener('click', () => {
    showFavoritesOnly = !showFavoritesOnly;
    updateFavoritesInterface();
    applyFilters();
  });
}

updateFavoritesInterface();
renderCart();

const burgerBtn = document.getElementById('burger');
const siteNav = document.getElementById('site-nav');

if (burgerBtn && siteNav) {
  burgerBtn.addEventListener('click', () => {
    const isOpen = siteNav.classList.toggle('site-nav--open');
    burgerBtn.classList.toggle('burger--active');
    burgerBtn.setAttribute('aria-expanded', isOpen);
  });
}


const PROMO_CODES = {
  POWER10: 10,
  SPORT15: 15,
  WELCOME5: 5
};

let activePromo = null;

const promoInput = document.getElementById('promo-input');
const promoApply = document.getElementById('promo-apply');
const promoMessage = document.getElementById('promo-message');
const promoDiscount = document.getElementById('promo-discount');
const promoDiscountValue = document.getElementById('promo-discount-value');
const promoFinal = document.getElementById('promo-final');
const promoFinalValue = document.getElementById('promo-final-value');

function updatePromoInterface() {
  const total = getCartTotal();

  if (total <= 0) {
    activePromo = null;

    if (promoDiscount) {
      promoDiscount.hidden = true;
    }

    if (promoFinal) {
      promoFinal.hidden = true;
    }

    if (promoMessage) {
      promoMessage.textContent = '';
    }

    return;
  }

  if (!activePromo) {
    if (promoDiscount) {
      promoDiscount.hidden = true;
    }

    if (promoFinal) {
      promoFinal.hidden = true;
    }

    return;
  }

  const discountPercent = PROMO_CODES[activePromo];
  const discountAmount = total * discountPercent / 100;
  const finalTotal = total - discountAmount;

  if (promoDiscount) {
    promoDiscount.hidden = false;
  }

  if (promoDiscountValue) {
    promoDiscountValue.textContent = formatPrice(discountAmount);
  }

  if (promoFinal) {
    promoFinal.hidden = false;
  }

  if (promoFinalValue) {
    promoFinalValue.textContent = formatPrice(finalTotal);
  }
}

function applyPromoCode() {
  if (!promoInput || !promoMessage) {
    return;
  }

  const code = promoInput.value.trim().toUpperCase();

  if (getCartTotal() <= 0) {
    promoMessage.textContent = 'Сначала добавьте товары в корзину.';
    promoMessage.className = 'promo-code__message promo-code__message--error';
    return;
  }

  if (!code) {
    promoMessage.textContent = 'Введите промокод.';
    promoMessage.className = 'promo-code__message promo-code__message--error';
    return;
  }

  if (!Object.prototype.hasOwnProperty.call(PROMO_CODES, code)) {
    promoMessage.textContent = 'Такого промокода не существует.';
    promoMessage.className = 'promo-code__message promo-code__message--error';
    return;
  }

  activePromo = code;

  promoMessage.textContent = `Промокод ${code} успешно применён! Скидка ${PROMO_CODES[code]}%.`;
  promoMessage.className = 'promo-code__message promo-code__message--success';

  updatePromoInterface();
}

if (promoApply) {
  promoApply.addEventListener('click', applyPromoCode);
}

if (promoInput) {
  promoInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      applyPromoCode();
    }
  });
}

const originalRenderCart = renderCart;

renderCart = function () {
  originalRenderCart();
  updatePromoInterface();
};
