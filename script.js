(function () {
      const STORAGE_KEY = 'kiln_table_cart_v1';

;

      let products = [];
      let state = {
        search: '',
        category: 'All',
        sort: 'featured',
        cart: loadCart()
      };

      // DOM elements
      const catalogueView = document.getElementById('catalogue-view');
      const checkoutView = document.getElementById('checkout-view');
      const searchForm = document.getElementById('search-form');
      const backToCatalogueBtn = document.getElementById('back-to-catalogue-btn');

      const productGrid = document.getElementById('product-grid');
      const emptyState = document.getElementById('empty-state');
      const emptyStateMessage = document.getElementById('empty-state-message');
      const resultsSummary = document.getElementById('results-summary');
      const categoryFiltersEl = document.getElementById('category-filters');
      const searchInput = document.getElementById('search-input');
      const sortSelect = document.getElementById('sort-select');
      const resetFiltersBtn = document.getElementById('reset-filters-btn');

      const cartOpenBtn = document.getElementById('cart-open-btn');
      const cartCloseBtn = document.getElementById('cart-close-btn');
      const cartDrawer = document.getElementById('cart-drawer');
      const cartBackdrop = document.getElementById('cart-backdrop');
      const cartItemsContainer = document.getElementById('cart-items-container');
      const headerCartCount = document.getElementById('header-cart-count');
      const headerCartTotal = document.getElementById('header-cart-total');
      const drawerCartCount = document.getElementById('drawer-cart-count');
      const drawerSummaryCount = document.getElementById('drawer-summary-count');
      const drawerCartTotal = document.getElementById('drawer-cart-total');
      const clearCartBtn = document.getElementById('clear-cart-btn');
      const checkoutBtn = document.getElementById('checkout-btn');

      // Checkout & confirmation DOM elements
      const summaryItemsEl = document.getElementById('summary-items');
      const summaryItemCountEl = document.getElementById('summary-item-count');
      const summarySubtotalEl = document.getElementById('summary-subtotal');
      const summaryShippingEl = document.getElementById('summary-shipping');
      const summaryTotalEl = document.getElementById('summary-total');
      const payBtnLabelEl = document.getElementById('pay-btn-label');
      const checkoutForm = document.getElementById('checkout-form');
      const formError = document.getElementById('form-error');
      const confirmationView = document.getElementById('confirmation-view');
      const checkoutPageTitle = document.getElementById('checkout-page-title');
      const checkoutPageSubtitle = document.getElementById('checkout-page-subtitle');
      const confirmOrderNumber = document.getElementById('confirm-order-number');
      const confirmHeading = document.getElementById('confirm-heading');
      const confirmEmail = document.getElementById('confirm-email');
      const confirmAddress = document.getElementById('confirm-address');
      const continueShoppingBtn = document.getElementById('continue-shopping-btn');

      function loadCart() {
        try {
          const raw = window.localStorage.getItem(STORAGE_KEY);
          if (!raw) return [];
          const parsed = JSON.parse(raw);
          return Array.isArray(parsed) ? parsed : [];
        } catch (err) {
          return [];
        }
      }

      function saveCart() {
        try {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.cart));
        } catch (err) {
          // Ignore storage errors in sandboxed iframes
        }
      }

      function formatCurrency(amount) {
        return '$' + Number(amount).toFixed(2);
      }

      function getCategories() {
        const cats = ['All'];
        products.forEach((p) => {
          if (!cats.includes(p.category)) cats.push(p.category);
        });
        return cats;
      }

      function renderCategoryChips() {
        const categories = getCategories();
        categoryFiltersEl.innerHTML = '';
        categories.forEach((cat) => {
          const isSelected = state.category === cat;
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.setAttribute('data-component-id', 'chip-filter');
          btn.setAttribute('data-component-type', 'chip');
          btn.setAttribute('data-component-variant', 'filter');
          btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
          btn.className = isSelected
            ? 'inline-flex items-center px-gutter-md py-gutter-xs rounded border border-light-primary bg-light-primary text-light-on-primary transition-colors duration-state-change ease-state-change'
            : 'inline-flex items-center px-gutter-md py-gutter-xs rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low transition-colors duration-state-change ease-state-change';

          const span = document.createElement('span');
          span.className = 'font-label text-label-lg';
          span.setAttribute('data-design-text-token', 'label-lg');
          span.textContent = cat;
          btn.appendChild(span);

          btn.addEventListener('click', () => {
            state.category = cat;
            renderCategoryChips();
            renderProducts();
          });
          categoryFiltersEl.appendChild(btn);
        });
      }

      function getFilteredAndSortedProducts() {
        const query = state.search.trim().toLowerCase();
        let filtered = products.filter((p) => {
          const matchesCategory = state.category === 'All' || p.category === state.category;
          const matchesSearch = !query || p.name.toLowerCase().includes(query);
          return matchesCategory && matchesSearch;
        });

        if (state.sort === 'price-asc') {
          filtered = filtered.slice().sort((a, b) => a.price - b.price);
        } else if (state.sort === 'price-desc') {
          filtered = filtered.slice().sort((a, b) => b.price - a.price);
        } else if (state.sort === 'rating-desc') {
          filtered = filtered.slice().sort((a, b) => b.rating - a.rating);
        }
        return filtered;
      }

      function renderProducts() {
        const visible = getFilteredAndSortedProducts();
        resultsSummary.textContent = `Showing ${visible.length} of ${products.length} items`;

        if (visible.length === 0) {
          productGrid.innerHTML = '';
          productGrid.hidden = true;
          emptyState.hidden = false;
          const parts = [];
          if (state.search.trim()) parts.push(`"${state.search.trim()}"`);
          if (state.category !== 'All') parts.push(`category "${state.category}"`);
          emptyStateMessage.textContent = parts.length
            ? `No products matched ${parts.join(' in ')}. Try adjusting or resetting your filters.`
            : 'No products matched your current filters.';
          return;
        }

        productGrid.hidden = false;
        emptyState.hidden = true;
        productGrid.innerHTML = '';

        visible.forEach((product) => {
          const card = document.createElement('article');
          card.setAttribute('data-component-id', 'card-action');
          card.setAttribute('data-component-type', 'card');
          card.setAttribute('data-component-variant', 'action');
          card.className = 'flex flex-col h-full rounded border border-light-outline-variant bg-light-surface-container-lowest overflow-hidden';

          const mediaWrap = document.createElement('div');
          mediaWrap.className = 'aspect-square w-full bg-light-surface-container-low overflow-hidden border-b border-light-outline-variant';
          const img = document.createElement('img');
          img.src = product.image;
          img.alt = product.alt || product.name;
          img.loading = 'lazy';
          img.className = 'w-full h-full object-cover';
          mediaWrap.appendChild(img);

          const body = document.createElement('div');
          body.className = 'flex flex-col flex-1 justify-between p-gutter-md gap-gutter-md';

          const header = document.createElement('header');
          header.className = 'flex flex-col gap-gutter-xs';

          const metaRow = document.createElement('div');
          metaRow.className = 'flex items-center justify-between gap-gutter-sm';

          const catLabel = document.createElement('span');
          catLabel.className = 'font-label text-label-sm uppercase text-light-on-surface-variant';
          catLabel.setAttribute('data-design-text-token', 'label-sm');
          catLabel.textContent = product.category;

          const ratingWrap = document.createElement('span');
          ratingWrap.className = 'inline-flex items-center gap-gutter-xs font-mono text-mono-sm text-light-on-surface tabular-nums';
          ratingWrap.setAttribute('data-design-text-token', 'mono-sm');
          ratingWrap.innerHTML = `<span class="material-symbols-outlined text-label-sm text-light-secondary" style="font-variation-settings: 'FILL' 1;" aria-hidden="true">star</span>${product.rating.toFixed(1)}`;

          metaRow.appendChild(catLabel);
          metaRow.appendChild(ratingWrap);

          const title = document.createElement('h3');
          title.className = 'font-headline text-title-md text-light-on-surface text-balance';
          title.setAttribute('data-design-text-token', 'title-md');
          title.textContent = product.name;

          header.appendChild(metaRow);
          header.appendChild(title);

          const footer = document.createElement('footer');
          footer.className = 'flex items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant';

          const priceEl = document.createElement('span');
          priceEl.className = 'font-mono text-mono-md text-light-on-surface tabular-nums';
          priceEl.setAttribute('data-design-text-token', 'mono-md');
          priceEl.textContent = formatCurrency(product.price);

          const addBtn = document.createElement('button');
          addBtn.type = 'button';
          addBtn.setAttribute('data-component-id', 'button-primary');
          addBtn.setAttribute('data-component-type', 'button');
          addBtn.setAttribute('data-component-variant', 'primary');
          addBtn.className = 'inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-state-change ease-state-change';

          const btnLabel = document.createElement('span');
          btnLabel.className = 'font-label text-label-lg';
          btnLabel.setAttribute('data-design-text-token', 'label-lg');
          btnLabel.textContent = 'Add to bag';
          addBtn.appendChild(btnLabel);

          addBtn.addEventListener('click', () => {
            addToCart(product.id);
            btnLabel.textContent = 'Added';
            setTimeout(() => {
              btnLabel.textContent = 'Add to bag';
            }, 900);
          });

          footer.appendChild(priceEl);
          footer.appendChild(addBtn);

          body.appendChild(header);
          body.appendChild(footer);

          card.appendChild(mediaWrap);
          card.appendChild(body);
          productGrid.appendChild(card);
        });
      }

      function addToCart(productId) {
        const existing = state.cart.find((item) => item.id === productId);
        if (existing) {
          existing.qty += 1;
        } else {
          state.cart.push({ id: productId, qty: 1 });
        }
        saveCart();
        renderCart();
      }

      function updateQuantity(productId, delta) {
        const item = state.cart.find((entry) => entry.id === productId);
        if (!item) return;
        item.qty += delta;
        if (item.qty <= 0) {
          state.cart = state.cart.filter((entry) => entry.id !== productId);
        }
        saveCart();
        renderCart();
      }

      function removeFromCart(productId) {
        state.cart = state.cart.filter((entry) => entry.id !== productId);
        saveCart();
        renderCart();
      }

      function renderCart() {
        let totalCount = 0;
        let totalAmount = 0;

        cartItemsContainer.innerHTML = '';

        const validItems = state.cart
          .map((entry) => {
            const product = products.find((p) => p.id === entry.id);
            return product ? { product, qty: entry.qty } : null;
          })
          .filter(Boolean);

        validItems.forEach(({ product, qty }) => {
          totalCount += qty;
          totalAmount += product.price * qty;

          const row = document.createElement('div');
          row.className = 'flex items-start gap-gutter-md p-gutter-sm rounded border border-light-outline-variant bg-light-surface';

          const thumb = document.createElement('img');
          thumb.src = product.image;
          thumb.alt = product.alt || product.name;
          thumb.className = 'w-16 h-16 rounded-sm object-cover border border-light-outline-variant shrink-0';

          const info = document.createElement('div');
          info.className = 'flex-1 min-w-0 flex flex-col gap-gutter-xs';

          const nameEl = document.createElement('h3');
          nameEl.className = 'font-headline text-title-md text-light-on-surface text-balance';
          nameEl.setAttribute('data-design-text-token', 'title-md');
          nameEl.textContent = product.name;

          const priceRow = document.createElement('div');
          priceRow.className = 'flex items-center justify-between gap-gutter-sm';

          const unitPrice = document.createElement('span');
          unitPrice.className = 'font-mono text-mono-sm text-light-on-surface-variant tabular-nums';
          unitPrice.setAttribute('data-design-text-token', 'mono-sm');
          unitPrice.textContent = `${formatCurrency(product.price)} each`;

          const lineTotal = document.createElement('span');
          lineTotal.className = 'font-mono text-mono-sm text-light-on-surface tabular-nums';
          lineTotal.setAttribute('data-design-text-token', 'mono-sm');
          lineTotal.textContent = formatCurrency(product.price * qty);

          priceRow.appendChild(unitPrice);
          priceRow.appendChild(lineTotal);

          const controls = document.createElement('div');
          controls.className = 'flex items-center justify-between gap-gutter-sm pt-gutter-xs';

          const stepper = document.createElement('div');
          stepper.className = 'inline-flex items-center rounded border border-light-outline-variant bg-light-surface-container-lowest';

          const decBtn = document.createElement('button');
          decBtn.type = 'button';
          decBtn.setAttribute('aria-label', `Decrease quantity of ${product.name}`);
          decBtn.className = 'w-8 h-8 inline-flex items-center justify-center text-light-on-surface hover:bg-light-surface-container-low';
          decBtn.innerHTML = '<span class="material-symbols-outlined text-body-md" aria-hidden="true">remove</span>';
          decBtn.addEventListener('click', () => updateQuantity(product.id, -1));

          const qtyText = document.createElement('span');
          qtyText.className = 'px-gutter-sm font-mono text-mono-sm text-light-on-surface tabular-nums';
          qtyText.setAttribute('data-design-text-token', 'mono-sm');
          qtyText.textContent = String(qty);

          const incBtn = document.createElement('button');
          incBtn.type = 'button';
          incBtn.setAttribute('aria-label', `Increase quantity of ${product.name}`);
          incBtn.className = 'w-8 h-8 inline-flex items-center justify-center text-light-on-surface hover:bg-light-surface-container-low';
          incBtn.innerHTML = '<span class="material-symbols-outlined text-body-md" aria-hidden="true">add</span>';
          incBtn.addEventListener('click', () => updateQuantity(product.id, 1));

          stepper.appendChild(decBtn);
          stepper.appendChild(qtyText);
          stepper.appendChild(incBtn);

          const removeBtn = document.createElement('button');
          removeBtn.type = 'button';
          removeBtn.className = 'font-label text-label-sm text-light-secondary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded px-1';
          removeBtn.setAttribute('data-design-text-token', 'label-sm');
          removeBtn.textContent = 'Remove';
          removeBtn.addEventListener('click', () => removeFromCart(product.id));

          controls.appendChild(stepper);
          controls.appendChild(removeBtn);

          info.appendChild(nameEl);
          info.appendChild(priceRow);
          info.appendChild(controls);

          row.appendChild(thumb);
          row.appendChild(info);
          cartItemsContainer.appendChild(row);
        });

        if (validItems.length === 0) {
          const emptyCart = document.createElement('div');
          emptyCart.className = 'flex-1 flex flex-col items-center justify-center text-center py-section gap-gutter-sm';
          emptyCart.innerHTML = `
            <span class="material-symbols-outlined text-headline-lg text-light-on-surface-variant" aria-hidden="true">shopping_bag</span>
            <p class="font-body text-body-md text-light-on-surface-variant text-pretty" data-design-text-token="body-md">Your bag is empty. Add pieces from the catalogue to begin.</p>
          `;
          cartItemsContainer.appendChild(emptyCart);
        }

        headerCartCount.textContent = String(totalCount);
        headerCartTotal.textContent = formatCurrency(totalAmount);
        drawerCartCount.textContent = `(${totalCount})`;
        drawerSummaryCount.textContent = String(totalCount);
        drawerCartTotal.textContent = formatCurrency(totalAmount);

        const isEmpty = validItems.length === 0;
        clearCartBtn.disabled = isEmpty;
        checkoutBtn.disabled = isEmpty;
      }

      function openDrawer() {
        cartBackdrop.hidden = false;
        cartDrawer.hidden = false;
        cartDrawer.setAttribute('aria-hidden', 'false');
        cartOpenBtn.setAttribute('aria-expanded', 'true');
        cartCloseBtn.focus();
      }

      function closeDrawer() {
        cartBackdrop.hidden = true;
        cartDrawer.hidden = true;
        cartDrawer.setAttribute('aria-hidden', 'true');
        cartOpenBtn.setAttribute('aria-expanded', 'false');
        cartOpenBtn.focus();
      }

      // Event listeners
      searchInput.addEventListener('input', (e) => {
        state.search = e.target.value;
        renderProducts();
      });

      sortSelect.addEventListener('change', (e) => {
        state.sort = e.target.value;
        renderProducts();
      });

      resetFiltersBtn.addEventListener('click', () => {
        state.search = '';
        state.category = 'All';
        state.sort = 'featured';
        searchInput.value = '';
        sortSelect.value = 'featured';
        renderCategoryChips();
        renderProducts();
      });

      cartOpenBtn.addEventListener('click', openDrawer);
      cartCloseBtn.addEventListener('click', closeDrawer);
      cartBackdrop.addEventListener('click', closeDrawer);
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !cartDrawer.hidden) closeDrawer();
      });

      clearCartBtn.addEventListener('click', () => {
        state.cart = [];
        saveCart();
        renderCart();
      });

      function renderCheckoutSummary() {
        summaryItemsEl.innerHTML = '';
        let totalCount = 0;
        let subtotal = 0;

        state.cart.forEach((entry) => {
          const product = products.find((p) => p.id === entry.id);
          if (!product) return;

          totalCount += entry.qty;
          const lineTotal = product.price * entry.qty;
          subtotal += lineTotal;

          const row = document.createElement('div');
          row.className = 'flex items-center gap-gutter-md';

          const img = document.createElement('img');
          img.src = product.image;
          img.alt = product.alt || product.name;
          img.className = 'w-14 h-14 rounded-sm object-cover border border-light-outline-variant shrink-0';

          const info = document.createElement('div');
          info.className = 'flex-1 min-w-0 flex flex-col';

          const title = document.createElement('span');
          title.className = 'font-headline text-title-md text-light-on-surface text-balance';
          title.setAttribute('data-design-text-token', 'title-md');
          title.textContent = product.name;

          const meta = document.createElement('span');
          meta.className = 'font-mono text-mono-sm text-light-on-surface-variant tabular-nums';
          meta.setAttribute('data-design-text-token', 'mono-sm');
          meta.textContent = `Qty ${entry.qty} × ${formatCurrency(product.price)}`;

          info.appendChild(title);
          info.appendChild(meta);

          const linePrice = document.createElement('span');
          linePrice.className = 'font-mono text-mono-sm text-light-on-surface tabular-nums shrink-0';
          linePrice.setAttribute('data-design-text-token', 'mono-sm');
          linePrice.textContent = formatCurrency(lineTotal);

          row.appendChild(img);
          row.appendChild(info);
          row.appendChild(linePrice);
          summaryItemsEl.appendChild(row);
        });

        const shipping = subtotal >= 75 || subtotal === 0 ? 0 : 8.00;
        const total = subtotal + shipping;

        summaryItemCountEl.textContent = `${totalCount} ${totalCount === 1 ? 'item' : 'items'}`;
        summarySubtotalEl.textContent = formatCurrency(subtotal);
        summaryShippingEl.textContent = shipping === 0 ? 'Free' : formatCurrency(shipping);
        summaryTotalEl.textContent = formatCurrency(total);
        payBtnLabelEl.textContent = `Pay ${formatCurrency(total)}`;
      }

      function openCheckout() {
        if (state.cart.length === 0) return;
        closeDrawer();
        renderCheckoutSummary();
        checkoutForm.hidden = false;
        confirmationView.hidden = true;
        formError.hidden = true;
        checkoutPageTitle.textContent = 'Checkout';
        checkoutPageSubtitle.textContent = 'Complete your shipping and payment details to place your studio order.';
        catalogueView.hidden = true;
        checkoutView.hidden = false;
        searchForm.hidden = true;
        cartOpenBtn.hidden = true;
        backToCatalogueBtn.hidden = false;
        window.scrollTo({ top: 0, behavior: 'instant' });
      }

      function openCatalogue() {
        checkoutView.hidden = true;
        catalogueView.hidden = false;
        searchForm.hidden = false;
        cartOpenBtn.hidden = false;
        backToCatalogueBtn.hidden = true;
        window.scrollTo({ top: 0, behavior: 'instant' });
      }

      checkoutBtn.addEventListener('click', openCheckout);
      backToCatalogueBtn.addEventListener('click', openCatalogue);
      continueShoppingBtn.addEventListener('click', openCatalogue);

      checkoutForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('customer-name').value.trim();
        const email = document.getElementById('customer-email').value.trim();
        const address = document.getElementById('shipping-address').value.trim();
        const city = document.getElementById('shipping-city').value.trim();
        const zip = document.getElementById('shipping-zip').value.trim();
        const card = document.getElementById('card-number').value.trim();
        const exp = document.getElementById('card-expiry').value.trim();
        const cvc = document.getElementById('card-cvc').value.trim();

        if (!name || !email || !address || !city || !zip || !card || !exp || !cvc) {
          formError.hidden = false;
          return;
        }

        formError.hidden = true;
        const orderCode = 'ORDER #KT-' + Math.floor(1000 + Math.random() * 9000);
        confirmOrderNumber.textContent = orderCode;
        confirmHeading.textContent = `Thank you, ${name}`;
        confirmEmail.textContent = email;
        confirmAddress.textContent = `${address}, ${city} ${zip}`;

        checkoutPageTitle.textContent = 'Order Confirmed';
        checkoutPageSubtitle.textContent = 'We are packing your stoneware and kitchen provisions with care.';

        state.cart = [];
        saveCart();
        renderCart();

        checkoutForm.hidden = true;
        confirmationView.hidden = false;
        window.scrollTo({ top: 0, behavior: 'instant' });
      });

      // Load the catalogue from the separate products.json file.
      async function init() {
        try {
          const response = await fetch('./products.json', { cache: 'no-store' });
          if (!response.ok) {
            throw new Error(`Could not load products.json (HTTP ${response.status}).`);
          }

          const loadedProducts = await response.json();
          if (!Array.isArray(loadedProducts) || loadedProducts.length === 0) {
            throw new Error('products.json must contain a non-empty array of products.');
          }

          products = loadedProducts;
          renderCategoryChips();
          renderProducts();
          renderCart();
        } catch (error) {
          console.error('Catalogue loading error:', error);
          productGrid.innerHTML = '';
          emptyState.hidden = false;
          emptyStateMessage.textContent =
            location.protocol === 'file:'
              ? 'To load products.json, run this project through a local web server or publish it with GitHub Pages. Opening index.html directly from your computer blocks the JSON request in the browser.'
              : 'The catalogue could not load. Please check that products.json is in the same folder as index.html, then refresh the page.';
          renderCart();
        }
      }

      init();
    })();
