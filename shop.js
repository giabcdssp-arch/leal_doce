/*
 * LEAL_DOCE — catálogo com personalização, carrinho e pedido pelo WhatsApp.
 * Os dados abaixo refletem o cardápio e as condições enviados pela responsável.
 * O catálogo pode ser atualizado pelo painel administrativo: localmente em modo de teste
 * ou via Supabase quando a integração for conectada.
 */
(() => {
  "use strict";

  const WHATSAPP_NUMBER = "5511969753931";
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const money = (value) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);
  const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);

  let products = [
    {
      id: "trufa", category: "unidades", categoryName: "Trufas e alfajores", name: "Trufas", description: "Trufas de chocolate com sabores para escolher.", image: "assets/trufas-recheadas.webp", price: 8, priceText: "R$ 8,00 / unidade", tag: "Por unidade", type: "flavor",
      flavors: ["Maracujá", "Tradicional", "Prestígio", "Brigadeiro", "Leite Ninho"]
    },
    {
      id: "alfajor", category: "unidades", categoryName: "Trufas e alfajores", name: "Alfajor", description: "Alfajor coberto com chocolate. Escolha o recheio.", image: "assets/alfajor-ilustrativo.webp", price: 7, priceText: "R$ 7,00 / unidade", tag: "Imagem ilustrativa", illustrative: true, type: "flavor",
      flavors: ["Brigadeiro", "Prestígio", "Doce de Leite", "Paçoca"]
    },
    {
      id: "pote-doce-leite", category: "potes", categoryName: "Potes", name: "Doce de Leite no Pote", description: "Pote de 220 ml com doce de leite.", image: "assets/doce-de-leite-pote.webp", price: 22, priceText: "R$ 22,00 · 220 ml", tag: "220 ml", type: "simple"
    },
    {
      id: "pote-maracuja", category: "potes", categoryName: "Potes", name: "Maracujá no Pote", description: "Sobremesa de maracujá em pote de 220 ml.", image: "assets/maracuja-pote.webp", price: 28, priceText: "R$ 28,00 · 220 ml", tag: "220 ml", type: "simple"
    },
    {
      id: "pote-brigadeiro", category: "potes", categoryName: "Potes", name: "Brigadeiro no Pote", description: "Brigadeiro cremoso com finalização de granulado.", image: "assets/brigadeiro-pote.webp", price: 26, priceText: "R$ 26,00 · 220 ml", tag: "220 ml", type: "simple"
    },
    {
      id: "cone-trufado", category: "cones", categoryName: "Cones e pão de mel", name: "Cone Trufado", description: "Casquinha de chocolate com recheio cremoso. Escolha o sabor.", image: "assets/cone-trufado.webp", price: 12, priceText: "R$ 12,00 / unidade", tag: "Escolha o sabor", type: "flavor",
      flavors: ["Brigadeiro", "Maracujá", "Prestígio", "Ferrero", "Leite Ninho", "Nutella"]
    },
    {
      id: "pao-de-mel", category: "cones", categoryName: "Cones e pão de mel", name: "Pão de Mel", description: "Pão de mel coberto com chocolate e recheio à escolha.", image: "assets/pao-de-mel-corte.webp", price: 12, priceText: "R$ 12,00 / unidade", tag: "Foto enviada", type: "flavor",
      flavors: ["Brigadeiro", "Doce de Leite", "Prestígio"]
    },
    {
      id: "mini-brownie", category: "finos", categoryName: "Doces finos", name: "Mini Brownie", description: "Mini brownies para eventos e comemorações. Pedido mínimo de 30 unidades.", image: "assets/mini-brownie.webp", price: 1.8, priceText: "R$ 180,00 / cento", tag: "Mínimo 30 unidades", type: "bulk",
      minQty: 30, priceBasis: "por unidade · R$ 180,00 o cento", customOrder: true, flavors: ["Brigadeiro", "Prestígio", "Leite Ninho", "Maracujá", "Nutella", "Doce de Leite"]
    },
    {
      id: "mini-trufa", category: "finos", categoryName: "Doces finos", name: "Mini Trufas", description: "Mini trufas para compor mesas de festa. Pedido mínimo de 30 unidades.", image: "assets/doces-finos-leal.webp", price: 2.1, priceText: "R$ 210,00 / cento", tag: "Mínimo 30 unidades", type: "bulk",
      minQty: 30, priceBasis: "por unidade · R$ 210,00 o cento", customOrder: true, flavors: ["Brigadeiro", "Prestígio", "Sensação", "Leite Ninho", "Maracujá", "Doce de Leite", "Ao Leite", "Chocolate Branco"]
    },
    {
      id: "festa-tradicional", category: "festa", categoryName: "Doces de festa", name: "Doces de Festa · Tradicionais", description: "Sabores tradicionais para festas. Pedido mínimo de 30 unidades.", image: "assets/doces-festa-leal.webp", price: 0.9, priceText: "R$ 90,00 / cento", tag: "Mínimo 30 unidades", type: "bulk",
      minQty: 30, priceBasis: "por unidade · R$ 90,00 o cento", customOrder: true, flavors: ["Brigadeiro", "Beijinho", "Bicho de Pé", "Leite Ninho", "Paçoca"]
    },
    {
      id: "festa-especial", category: "festa", categoryName: "Doces de festa", name: "Doces de Festa · Especiais", description: "Sabores especiais para festas. Pedido mínimo de 30 unidades.", image: "assets/doces-finos-leal.webp", price: 1.2, priceText: "R$ 120,00 / cento", tag: "Mínimo 30 unidades", type: "bulk",
      minQty: 30, priceBasis: "por unidade · R$ 120,00 o cento", customOrder: true, flavors: ["Leite Ninho com Nutella", "Doce de Leite", "Café", "Maracujá"]
    },
    {
      id: "bolo-personalizado", category: "bolos", categoryName: "Bolos", name: "Bolo Personalizado", description: "Bolos de até 5 kg. Escolha cobertura, formato, massa e até dois recheios.", image: "assets/bolos-bento-personalizados.webp", price: null, priceText: "A partir de R$ 40,00", tag: "Até 5 kg", type: "cake", customOrder: true
    },
    {
      id: "cookie", category: "outros", categoryName: "Cookies", name: "Cookie de Baunilha com Gotas de Chocolate", description: "Cookie de baunilha com gotas de chocolate, preparado artesanalmente.", image: "assets/cookies-artesanais.webp", price: 8, priceText: "R$ 8,00 / unidade", tag: "Foto enviada", type: "simple"
    }
  ];

  const defaultProducts = products.map(product => ({ ...product }));
  const CATALOG_STORAGE_KEY = "leal_doce_catalog_v1";
  let catalogCategories = [];

  function normalizeName(value) {
    return String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  }

  function mapManagedProduct(row, categories) {
    const category = categories.find(item => item.id === row.category_id);
    const base = defaultProducts.find(item => item.id === row.product_key) || defaultProducts.find(item => normalizeName(item.name) === normalizeName(row.name));
    return {
      ...(base || {}),
      id: base?.id || row.id,
      databaseId: row.id,
      name: row.name,
      category: category?.slug || row.category_slug || base?.category || "outros",
      categoryName: category?.name || base?.categoryName || "Outros",
      description: row.description || "",
      image: row.image_url || base?.image || "assets/favicon.svg",
      price: row.price == null ? null : Number(row.price),
      priceText: row.price_text || (row.price == null ? "Preço a confirmar" : `${money(Number(row.price))} / unidade`),
      tag: row.tag || base?.tag || "Novo no cardápio",
      type: row.product_type || base?.type || "simple",
      flavors: Array.isArray(row.flavors) ? row.flavors : (base?.flavors || []),
      minQty: Number(row.min_quantity || base?.minQty || 1),
      customOrder: Boolean(row.custom_order),
      active: row.active !== false,
      illustrative: base?.illustrative || false
    };
  }

  function applyLocalManagedCatalog() {
    try {
      const saved = JSON.parse(localStorage.getItem(CATALOG_STORAGE_KEY) || "null");
      if (!saved || !Array.isArray(saved.products) || !Array.isArray(saved.categories)) return false;
      catalogCategories = saved.categories;
      const activeCategoryIds = new Set(catalogCategories.filter(category => category.active !== false).map(category => category.id));
      products = saved.products.filter(product => product.active !== false && activeCategoryIds.has(product.category_id)).map(product => mapManagedProduct(product, catalogCategories));
      return true;
    } catch (error) {
      console.warn("Não foi possível carregar o cardápio local salvo.", error);
      return false;
    }
  }

  async function loadRemoteManagedCatalog() {
    const config = window.LEAL_DOCE_CONFIG || {};
    const url = String(config.supabaseUrl || "").trim();
    const key = String(config.supabaseAnonKey || "").trim();
    if (!url || !key) return false;
    try {
      const { createClient } = await import("https://esm.sh/@supabase/supabase-js@2");
      const client = createClient(url, key);
      const [categoryResult, productResult] = await Promise.all([
        client.from("categories").select("id,name,slug,active,sort_order").order("sort_order").order("name"),
        client.from("products").select("id,product_key,category_id,name,description,price,price_text,image_url,active,product_type,flavors,min_quantity,custom_order,tag").order("created_at")
      ]);
      if (categoryResult.error || productResult.error) throw categoryResult.error || productResult.error;
      catalogCategories = categoryResult.data || [];
      const remoteRows = productResult.data || [];
      if (!remoteRows.length) return false;
      const activeCategoryIds = new Set(catalogCategories.filter(category => category.active !== false).map(category => category.id));
      products = remoteRows.filter(row => row.active !== false && activeCategoryIds.has(row.category_id)).map(row => mapManagedProduct(row, catalogCategories));
      return true;
    } catch (error) {
      console.warn("O catálogo remoto não pôde ser carregado. Será exibido o cardápio padrão.", error);
      return false;
    }
  }

  async function loadManagedCatalog() {
    const remoteLoaded = await loadRemoteManagedCatalog();
    if (!remoteLoaded) applyLocalManagedCatalog();
  }

  const cart = new Map();
  const grid = $("#product-grid");
  const managedCustomGrid = $("#managed-custom-products");
  const productDialog = $("#product-dialog");
  const productForm = $("#product-options-form");
  const optionsWrap = $("#product-options");
  const cartDialog = $("#cart-dialog");
  const cartItems = $("#cart-items");
  const checkoutForm = $("#checkout-form");
  const checkoutMessage = $("#checkout-message");
  const successPanel = $("#order-success");
  let activeProduct = null;

  function toast(message) {
    const node = $("#toast");
    if (!node) return;
    node.textContent = message;
    node.classList.add("is-visible");
    window.clearTimeout(toast.timer);
    toast.timer = window.setTimeout(() => node.classList.remove("is-visible"), 3000);
  }

  function showDialog(dialog) {
    if (!dialog) return;
    if (typeof dialog.showModal === "function") {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }
  }

  function closeDialog(dialog) {
    if (!dialog) return;
    if (typeof dialog.close === "function" && dialog.open) dialog.close();
    else dialog.removeAttribute("open");
  }

  function cardMarkup(product, index) {
    const label = product.priceText || "Consulte";
    const badge = product.illustrative ? "Foto de referência" : product.tag;
    return `<article class="product-card reveal" data-category="${product.category}" data-product-id="${product.id}">
      <div class="product-image"><img src="${product.image}" alt="${esc(product.name)}" loading="lazy"><span class="product-tag">${esc(badge)}</span></div>
      <div class="product-info">
        <div class="product-meta"><span>${esc(product.categoryName.toUpperCase())}</span><span>${String(index + 1).padStart(2, "0")}</span></div>
        <h3>${esc(product.name)}</h3><p>${esc(product.description)}</p>
        <div class="product-price">${esc(label)}</div>
        <div class="product-actions"><button class="product-configure" type="button" data-configure="${product.id}">Escolher opções <svg class="icon"><use href="#icon-arrow-up-right"/></svg></button></div>
      </div>
    </article>`;
  }

  function renderCatalogFilters(regularProducts) {
    const filters = $(".filters");
    if (!filters) return;
    const active = filters.querySelector(".is-active")?.dataset.filter || "todos";
    const categories = [...new Map(regularProducts.map(product => [product.category, product.categoryName])).entries()];
    const existingTodos = '<button class="filter-button is-active" type="button" data-filter="todos" aria-pressed="true">Todos</button>';
    filters.innerHTML = existingTodos + categories.map(([slug, name]) => `<button class="filter-button" type="button" data-filter="${esc(slug)}" aria-pressed="false">${esc(name)}</button>`).join("");
    const activeButton = filters.querySelector(`[data-filter="${CSS.escape(active)}"]`);
    if (activeButton) {
      filters.querySelectorAll(".filter-button").forEach(button => {
        const isActive = button === activeButton;
        button.classList.toggle("is-active", isActive);
        button.setAttribute("aria-pressed", String(isActive));
      });
    }
  }

  function renderProductsMarquee() {
    const groups = $$(".products-marquee-group");
    if (!groups.length) return;
    const visible = products.filter(product => product.active !== false);
    const markup = visible.map(product => `<a class="marquee-product" href="${product.customOrder ? "#personalizados" : "#encomendar"}"><span class="marquee-category">${esc(product.categoryName)}</span><strong>${esc(product.name)}</strong><span class="marquee-price">${esc(product.priceText || "Consulte")}</span></a>`).join("");
    groups[0].innerHTML = markup;
    if (groups[1]) groups[1].innerHTML = visible.map(product => `<a class="marquee-product" href="${product.customOrder ? "#personalizados" : "#encomendar"}" tabindex="-1"><span class="marquee-category">${esc(product.categoryName)}</span><strong>${esc(product.name)}</strong><span class="marquee-price">${esc(product.priceText || "Consulte")}</span></a>`).join("");
  }

  function renderCatalog() {
    const regularProducts = products.filter(product => !product.customOrder);
    const customProducts = products.filter(product => product.customOrder && !["bolo-personalizado", "mini-brownie", "mini-trufa", "festa-tradicional", "festa-especial"].includes(product.id));
    renderCatalogFilters(regularProducts);
    grid.innerHTML = regularProducts.map((product, index) => cardMarkup(product, index)).join("");
    if (managedCustomGrid) {
      managedCustomGrid.innerHTML = customProducts.map((product, index) => cardMarkup(product, index)).join("");
      managedCustomGrid.hidden = customProducts.length === 0;
    }
    renderProductsMarquee();
    if (window.gsap && window.ScrollTrigger && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      window.gsap.fromTo(".product-card", { y: 18, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .55, stagger: .045, clearProps: "all" });
    }
  }

  function fieldLabel(label, content, hint = "") {
    return `<label class="option-field"><span>${label}</span>${content}${hint ? `<small>${hint}</small>` : ""}</label>`;
  }

  function renderProductOptions(product) {
    const baseQty = product.minQty || 1;
    const pieces = [];
    if (product.flavors?.length) {
      pieces.push(fieldLabel("Escolha o sabor", `<select name="flavor" required>${product.flavors.map((flavor, i) => `<option value="${esc(flavor)}" ${i === 0 ? "selected" : ""}>${esc(flavor)}</option>`).join("")}</select>`));
    }
    if (product.type === "cake") {
      pieces.push(fieldLabel("Cobertura / estilo", `<select name="cakeStyle" required><option value="Naked Cake">Naked Cake</option><option value="ChantiNinho">ChantiNinho</option></select>`));
      pieces.push(fieldLabel("Formato", `<select name="cakeShape" required><option value="Redondo">Redondo</option><option value="Retangular">Retangular</option></select>`));
      pieces.push(fieldLabel("Tamanho", `<select name="cakeSize" id="cake-size" required><option value="mini">Mini bolo · até 2 pessoas · R$ 40,00</option><option value="kg">Por quilo · R$ 82,00/kg (1 kg serve aprox. 10 pessoas)</option></select>`));
      pieces.push(`<div class="option-field" id="cake-weight-wrap" hidden><label for="cake-weight">Peso desejado (de 1 a 5 kg)</label><input id="cake-weight" name="cakeWeight" type="number" min="1" max="5" step="0.5" value="1"></div>`);
      pieces.push(fieldLabel("Massa", `<select name="cakeMass" required><option value="Branca (Tradicional)">Branca (Tradicional)</option><option value="Chocolate">Chocolate</option><option value="Pão de Mel">Pão de Mel</option><option value="Churros">Churros</option><option value="Cenoura">Cenoura</option><option value="Brownie">Brownie (+ R$ 18,00/kg)</option></select>`));
      const fillings = ["Brigadeiro", "Leite Ninho", "Paçoca", "Doce de Leite", "Prestígio", "Maracujá", "Trufa de Chocolate (+ R$ 25,00/kg)", "Trufa de Nutella com Chocolate (+ R$ 25,00/kg)"];
      pieces.push(`<fieldset class="option-field option-fieldset"><legend>Recheios (escolha até 2)</legend><div class="flavor-check-grid">${fillings.map((f, i) => `<label class="flavor-check"><input type="checkbox" name="cakeFillings" value="${esc(f)}" ${i === 0 ? "checked" : ""}><span>${esc(f)}</span></label>`).join("")}</div><small>Os adicionais são calculados por kg, conforme indicado.</small></fieldset>`);
      pieces.push(`<p class="cake-config-note">Bolos de até 5 kg. 1 kg serve aproximadamente 10 pessoas. Não trabalhamos com topper. Você pode escolher até dois recheios.</p>`);
    } else if (product.type === "bulk") {
      pieces.push(`<p class="bulk-note">${esc(product.priceText)} · pedido mínimo de ${baseQty} unidades. O valor proporcional é calculado por unidade.</p>`);
    } else if (product.type === "quote") {
      pieces.push(`<p class="bulk-note">O preço será confirmado pela Alyne antes de fechar a encomenda.</p>`);
    }
    pieces.push(fieldLabel(product.type === "bulk" ? "Quantidade de unidades" : "Quantidade", `<input name="quantity" type="number" min="${baseQty}" max="${product.type === "cake" ? 1 : 500}" step="1" value="${baseQty}" required>` , product.type === "bulk" ? `Mínimo: ${baseQty} unidades.` : ""));
    optionsWrap.innerHTML = pieces.join("");
    const cakeSize = $("#cake-size", optionsWrap);
    const cakeWeightWrap = $("#cake-weight-wrap", optionsWrap);
    const cakeWeight = $("#cake-weight", optionsWrap);
    const isKg = cakeSize?.value === "kg";
    if (cakeWeightWrap) cakeWeightWrap.hidden = !isKg;
    if (cakeWeight) cakeWeight.required = isKg;
    updateDialogSummary();
  }

  function calculateProduct(product, formData) {
    const quantity = Math.max(product.minQty || 1, Number(formData.get("quantity") || 1));
    const details = {};
    let unitPrice = product.price;
    let total = product.price == null ? null : Number(product.price) * quantity;
    if (formData.get("flavor")) details.flavor = String(formData.get("flavor"));
    if (product.type === "cake") {
      const size = String(formData.get("cakeSize") || "mini");
      const weight = size === "kg" ? Math.min(5, Math.max(1, Number(formData.get("cakeWeight") || 1))) : 0;
      const mass = String(formData.get("cakeMass") || "Branca (Tradicional)");
      const fillings = formData.getAll("cakeFillings").slice(0, 2).map(String);
      const style = String(formData.get("cakeStyle") || "Naked Cake");
      const shape = String(formData.get("cakeShape") || "Redondo");
      details.cakeStyle = style; details.cakeShape = shape; details.cakeMass = mass; details.cakeFillings = fillings;
      if (size === "mini") {
        total = 40; unitPrice = 40; details.cakeSizeLabel = "Mini bolo (serve até 2 pessoas)";
      } else {
        const massExtra = mass === "Brownie" ? 18 : 0;
        const fillingExtra = fillings.filter(f => f.startsWith("Trufa de ")).length * 25;
        total = weight * (82 + massExtra + fillingExtra); unitPrice = total; details.cakeWeight = weight; details.cakeSizeLabel = `${weight} kg`;
      }
      details.cakePriceNote = size === "kg" ? "R$ 82/kg + adicionais escolhidos" : "Preço do mini bolo";
    } else if (product.type === "quote") {
      total = null; unitPrice = null;
    }
    return { quantity, unitPrice, total, details };
  }

  function getFormData() { return new FormData(productForm); }

  function updateDialogSummary() {
    if (!activeProduct) return;
    const data = getFormData();
    const calc = calculateProduct(activeProduct, data);
    const node = $("#product-dialog-summary");
    let label = calc.total == null ? "Valor a confirmar com a Alyne" : `Subtotal estimado: <strong>${money(calc.total)}</strong>`;
    if (activeProduct.type === "bulk") label += `<small>${money(activeProduct.price)}/unidade · ${esc(activeProduct.priceText)}</small>`;
    if (activeProduct.type === "cake") label += `<small>${esc(calc.details.cakePriceNote)}. Valor final confirmado pela Alyne.</small>`;
    if (node) node.innerHTML = label;
  }

  function openProduct(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    activeProduct = product;
    $("#product-dialog-image").src = product.image;
    $("#product-dialog-image").alt = product.name;
    $("#product-dialog-title").textContent = product.name;
    $("#product-dialog-category").textContent = product.categoryName.toUpperCase();
    $("#product-dialog-description").textContent = product.description;
    $("#product-dialog-price").textContent = product.priceText;
    renderProductOptions(product);
    showDialog(productDialog);
  }

  function cartKey(product, details) {
    return [product.id, details.flavor || "", details.cakeStyle || "", details.cakeShape || "", details.cakeSizeLabel || "", details.cakeMass || "", (details.cakeFillings || []).join("+")].join("::");
  }

  function addActiveProduct(event) {
    event.preventDefault();
    if (!activeProduct) return;
    const formData = getFormData();
    if (!productForm.reportValidity()) return;
    const calc = calculateProduct(activeProduct, formData);
    const item = {
      productId: activeProduct.id,
      databaseId: activeProduct.databaseId || (/^[0-9a-f-]{36}$/i.test(String(activeProduct.id)) ? activeProduct.id : null),
      name: activeProduct.name,
      category: activeProduct.categoryName,
      image: activeProduct.image,
      quantity: calc.quantity,
      minQty: activeProduct.minQty || 1,
      unitPrice: calc.unitPrice,
      total: calc.total,
      priceText: activeProduct.priceText,
      details: calc.details
    };
    const key = cartKey(activeProduct, calc.details);
    const existing = cart.get(key);
    if (existing) {
      existing.quantity += item.quantity;
      existing.total = existing.unitPrice == null ? null : existing.unitPrice * existing.quantity;
    } else {
      cart.set(key, item);
    }
    renderCart();
    closeDialog(productDialog);
    toast(`${activeProduct.name} adicionado ao pedido.`);
  }

  function itemDetailsText(item) {
    const bits = [];
    if (item.details.flavor) bits.push(`Sabor: ${item.details.flavor}`);
    if (item.details.cakeStyle) bits.push(item.details.cakeStyle, item.details.cakeShape, item.details.cakeSizeLabel, `Massa: ${item.details.cakeMass}`);
    if (item.details.cakeFillings?.length) bits.push(`Recheios: ${item.details.cakeFillings.join(" e ")}`);
    return bits.join(" · ");
  }

  function renderCart() {
    const count = [...cart.values()].reduce((sum, item) => sum + item.quantity, 0);
    $$('[data-cart-count]').forEach(el => { el.textContent = String(count); });
    if (!cartItems) return;
    if (!cart.size) {
      cartItems.innerHTML = `<div class="cart-empty"><span>♡</span><h3>Seu pedido ainda está vazio</h3><p>Escolha uma delícia no cardápio para começar.</p><button class="text-link" type="button" data-go-catalog>Ver cardápio ↗</button></div>`;
      $("#cart-total").textContent = money(0);
      checkoutForm.classList.add("is-disabled");
      return;
    }
    checkoutForm.classList.remove("is-disabled");
    cartItems.innerHTML = [...cart.entries()].map(([key, item]) => `
      <article class="cart-line" data-cart-key="${esc(key)}">
        <div class="cart-line-copy"><strong>${esc(item.name)}</strong><small>${esc(itemDetailsText(item) || item.category)}</small><span>${item.total == null ? "Preço sob consulta" : `${money(item.unitPrice)} por unidade · ${money(item.total)}`}</span></div>
        <div class="quantity-control"><button type="button" data-quantity="-1" data-key="${esc(key)}" aria-label="Diminuir quantidade">−</button><b>${item.quantity}</b><button type="button" data-quantity="1" data-key="${esc(key)}" aria-label="Aumentar quantidade">+</button></div>
        <button type="button" class="remove-cart-item" data-remove="${esc(key)}">Remover</button>
      </article>`).join("");
    const knownTotal = [...cart.values()].reduce((sum, item) => sum + (item.total ?? 0), 0);
    const hasQuote = [...cart.values()].some(item => item.total == null);
    $("#cart-total").textContent = hasQuote ? `${money(knownTotal)} + itens sob consulta` : money(knownTotal);
  }

  function buildWhatsAppMessage(formData, orderCode = "") {
    const lines = ["Olá, Leal_Doce! Gostaria de fazer esta encomenda:"];
    if (orderCode) lines.push(`Número do pedido: ${orderCode}`);
    lines.push("");
    [...cart.values()].forEach(item => {
      lines.push(`• ${item.quantity}x ${item.name}`);
      const detail = itemDetailsText(item);
      if (detail) lines.push(`  ${detail}`);
      lines.push(`  ${item.total == null ? "Preço a confirmar" : money(item.total)}`);
    });
    const knownTotal = [...cart.values()].reduce((sum, item) => sum + (item.total ?? 0), 0);
    const hasQuote = [...cart.values()].some(item => item.total == null);
    lines.push("");
    lines.push(`Total estimado: ${money(knownTotal)}${hasQuote ? " + produtos sob consulta" : ""}`);
    lines.push(`Nome: ${String(formData.get("customer_name") || "").trim()}`);
    lines.push(`WhatsApp: ${String(formData.get("customer_phone") || "").trim()}`);
    lines.push(`Recebimento: ${formData.get("fulfillment_method") === "delivery" ? "Entrega (a combinar)" : "Retirada (a combinar)"}`);
    if (formData.get("delivery_address")) lines.push(`Endereço/região: ${String(formData.get("delivery_address")).trim()}`);
    lines.push(`Data desejada: ${formData.get("desired_date")}`);
    if (formData.get("notes")) lines.push(`Observações: ${String(formData.get("notes")).trim()}`);
    lines.push("", "Sei que o pedido depende de confirmação de disponibilidade e da combinação do sinal de 50%. Aguardo retorno. Obrigada!");
    return lines.join("\n");
  }

  function setMinOrderDate() {
    const dateInput = $("#desired-date");
    if (!dateInput) return;
    const date = new Date();
    date.setDate(date.getDate() + 4);
    const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    dateInput.min = local;
    dateInput.value = local;
  }

  async function checkout(event) {
    event.preventDefault();
    checkoutMessage.textContent = "";
    if (!cart.size) { checkoutMessage.textContent = "Adicione pelo menos um produto ao pedido."; return; }
    if (!checkoutForm.reportValidity()) return;

    const fd = new FormData(checkoutForm);
    if (String(fd.get("website") || "")) return;
    const phoneDigits = String(fd.get("customer_phone") || "").replace(/\D/g, "");
    if (phoneDigits.length < 10 || phoneDigits.length > 13) { checkoutMessage.textContent = "Confira o número de WhatsApp informado."; return; }
    const addressRequired = fd.get("fulfillment_method") === "delivery";
    const address = String(fd.get("delivery_address") || "").trim();
    if (addressRequired && address.length < 8) { checkoutMessage.textContent = "Informe o endereço ou a região para consultar a entrega."; $("#delivery-address-wrap")?.querySelector("textarea")?.focus(); return; }

    const config = window.LEAL_DOCE_CONFIG || {};
    const projectUrl = String(config.supabaseUrl || "").trim().replace(/\/$/, "");
    const publishableKey = String(config.supabaseAnonKey || "").trim();
    if (!projectUrl || !publishableKey) {
      checkoutMessage.textContent = "A loja ainda não está conectada ao sistema de pedidos. Fale com a Leal_Doce pelo Instagram.";
      return;
    }

    const cartItems = [...cart.values()];
    const missingId = cartItems.find(item => !item.databaseId);
    if (missingId) {
      checkoutMessage.textContent = "Atualize o cardápio e tente novamente. Um produto ainda não está sincronizado com o banco de dados.";
      return;
    }

    const submitButton = checkoutForm.querySelector('button[type="submit"]');
    const originalButtonText = submitButton?.innerHTML || "";
    if (submitButton) { submitButton.disabled = true; submitButton.textContent = "Registrando pedido..."; }

    try {
      const payload = {
        customer_name: String(fd.get("customer_name") || "").trim(),
        customer_phone: phoneDigits,
        fulfillment_method: addressRequired ? "delivery" : "pickup",
        delivery_address: addressRequired ? address : "",
        desired_date: String(fd.get("desired_date") || ""),
        notes: String(fd.get("notes") || "").trim(),
        privacy_consent: fd.get("privacy_consent") === "on",
        website: String(fd.get("website") || ""),
        items: cartItems.map(item => ({
          product_id: item.databaseId,
          quantity: item.quantity,
          details: item.details || {}
        }))
      };
      const response = await fetch(`${projectUrl}/functions/v1/create-order`, {
        method: "POST",
        headers: { "Content-Type": "application/json", apikey: publishableKey },
        body: JSON.stringify(payload)
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.ok) {
        throw new Error(result.message || `Não foi possível registrar o pedido (erro ${response.status}).`);
      }

      const message = buildWhatsAppMessage(fd, result.orderCode || "");
      const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
      checkoutForm.hidden = true;
      successPanel.hidden = false;
      $("#order-whatsapp-link").href = whatsappUrl;
      $("#order-success-title").textContent = result.orderCode ? `Pedido ${result.orderCode} registrado!` : "Sua encomenda está quase pronta!";
      $("#order-success-message").textContent = "Seu pedido já foi registrado no sistema da Leal_Doce. Confira os detalhes e toque no botão abaixo para enviar a mensagem à Alyne pelo WhatsApp. Ela confirmará a disponibilidade, a entrega e o valor final.";
    } catch (error) {
      console.error("Falha ao registrar pedido:", error);
      checkoutMessage.textContent = `${error.message || "Não foi possível registrar o pedido."} Seu carrinho foi mantido. Tente novamente ou fale com a Alyne pelo Instagram.`;
    } finally {
      if (submitButton) { submitButton.disabled = false; submitButton.innerHTML = originalButtonText; }
    }
  }

  function updateFulfillment() {
    const method = $("#fulfillment-method");
    const wrap = $("#delivery-address-wrap");
    const textarea = wrap?.querySelector("textarea");
    const delivery = method?.value === "delivery";
    if (wrap) wrap.hidden = !delivery;
    if (textarea) textarea.required = delivery;
  }

  // Filtros do cardápio: delegação para continuar funcionando após a
  // reconstrução dinâmica dos botões e também em telas sensíveis ao toque.
  $(".filters")?.addEventListener("click", event => {
    const target = event.target instanceof Element ? event.target : event.target?.parentElement;
    const button = target?.closest(".filter-button[data-filter]");
    if (!button) return;

    event.preventDefault();
    const selected = button.dataset.filter || "todos";
    $(".filters")?.querySelectorAll(".filter-button").forEach(item => {
      const active = item === button;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-pressed", String(active));
    });

    $$("#product-grid .product-card").forEach(card => {
      const matches = selected === "todos" || card.dataset.category === selected;
      card.hidden = !matches;
    });
  });

  // Delegação global em fase de captura: mantém os controles clicáveis mesmo
  // quando os cards são recriados pelo catálogo dinâmico em navegadores móveis.
  document.addEventListener("click", event => {
    const target = event.target instanceof Element ? event.target : event.target?.parentElement;
    if (!target) return;
    const configureButton = target.closest("[data-configure]");
    if (configureButton) {
      event.preventDefault();
      openProduct(configureButton.dataset.configure);
      return;
    }
    const customButton = target.closest("[data-custom-configure]");
    if (customButton) {
      event.preventDefault();
      openProduct(customButton.dataset.customConfigure);
      return;
    }
    if (target.closest("[data-cart-open]")) {
      event.preventDefault();
      showDialog(cartDialog);
      return;
    }
    if (target.closest("[data-cart-close]")) {
      event.preventDefault();
      closeDialog(cartDialog);
      return;
    }
    if (target.closest("[data-product-close]")) {
      event.preventDefault();
      closeDialog(productDialog);
    }
  }, true);
  optionsWrap?.addEventListener("change", (event) => {
    if (event.target.name === "cakeSize") {
      const isKg = event.target.value === "kg";
      const weightWrap = $("#cake-weight-wrap", optionsWrap);
      const weightInput = $("#cake-weight", optionsWrap);
      if (weightWrap) weightWrap.hidden = !isKg;
      if (weightInput) weightInput.required = isKg;
    }
    if (event.target.name === "cakeFillings") {
      const selected = $$('input[name="cakeFillings"]:checked', optionsWrap);
      if (selected.length > 2) {
        event.target.checked = false;
        toast("Escolha no máximo dois sabores de recheio.");
      }
    }
    updateDialogSummary();
  });
  optionsWrap?.addEventListener("input", updateDialogSummary);
  productForm?.addEventListener("submit", addActiveProduct);
  cartDialog?.addEventListener("click", event => { if (event.target === cartDialog) closeDialog(cartDialog); });
  productDialog?.addEventListener("click", event => { if (event.target === productDialog) closeDialog(productDialog); });
  cartItems?.addEventListener("click", event => {
    const qtyButton = event.target.closest("[data-quantity]");
    const removeButton = event.target.closest("[data-remove]");
    const catalogButton = event.target.closest("[data-go-catalog]");
    if (qtyButton) {
      const key = qtyButton.dataset.key;
      const item = cart.get(key);
      if (!item) return;
      item.quantity = Math.max(item.minQty || 1, Math.min(500, item.quantity + Number(qtyButton.dataset.quantity)));
      item.total = item.unitPrice == null ? null : item.unitPrice * item.quantity;
      renderCart();
    }
    if (removeButton) { cart.delete(removeButton.dataset.remove); renderCart(); }
    if (catalogButton) { closeDialog(cartDialog); $("#encomendar")?.scrollIntoView({ behavior: "smooth" }); }
  });
  checkoutForm?.addEventListener("submit", checkout);
  $("#fulfillment-method")?.addEventListener("change", updateFulfillment);
  $("#order-whatsapp-link")?.addEventListener("click", () => {
    // Ao abrir o WhatsApp para enviar a encomenda, conclui o fluxo local e prepara uma nova compra.
    cart.clear();
    renderCart();
    checkoutForm.reset();
    checkoutForm.hidden = false;
    successPanel.hidden = true;
    checkoutMessage.textContent = "";
    updateFulfillment();
    toast("Pedido preparado! Seu carrinho foi limpo para a próxima compra.");
  });

  renderCart();
  setMinOrderDate();
  updateFulfillment();
  loadManagedCatalog().finally(() => renderCatalog());
  window.addEventListener("storage", event => {
    if (event.key === CATALOG_STORAGE_KEY) loadManagedCatalog().finally(() => renderCatalog());
  });
})();
