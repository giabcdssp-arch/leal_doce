/* Comentários públicos da Leal_Doce — gravação compartilhada via Supabase. */
(() => {
  "use strict";
  const $ = (selector) => document.querySelector(selector);
  const launcher = $("#reviews-launcher");
  const panel = $("#reviews-panel");
  const closeButton = $("#reviews-close");
  const form = $("#reviews-form");
  const list = $("#reviews-list");
  const feedback = $("#reviews-feedback");
  if (!launcher || !panel || !form || !list) return;

  let db = null;
  const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (ch) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;", "'":"&#39;"}[ch]));
  const say = (message, isError = false) => { feedback.textContent = message; feedback.style.color = isError ? "#a12b3d" : "#6d713f"; };

  launcher.addEventListener("click", () => {
    const willOpen = panel.hidden;
    panel.hidden = !willOpen;
    launcher.setAttribute("aria-expanded", String(willOpen));
    if (willOpen) loadReviews();
  });
  closeButton?.addEventListener("click", () => {
    panel.hidden = true;
    launcher.setAttribute("aria-expanded", "false");
    launcher.focus();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !panel.hidden) {
      panel.hidden = true;
      launcher.setAttribute("aria-expanded", "false");
    }
  });

  async function getClient() {
    if (db) return db;
    const config = window.LEAL_DOCE_CONFIG || {};
    if (!config.supabaseUrl || !config.supabaseAnonKey) throw new Error("A conexão com o banco ainda não está configurada.");
    const { createClient } = await import("https://esm.sh/@supabase/supabase-js@2");
    db = createClient(config.supabaseUrl, config.supabaseAnonKey);

    return db;
  }

  function renderReviews(rows) {
    if (!rows?.length) {
      list.innerHTML = '<p class="reviews-empty">Ainda não há comentários. Seja a primeira pessoa a contar como foi sua experiência!</p>';
      return;
    }
    list.innerHTML = rows.map((row) => {
      const stars = "★".repeat(Math.max(1, Math.min(5, Number(row.rating) || 5))) + "☆".repeat(5 - Math.max(1, Math.min(5, Number(row.rating) || 5)));
      return `<article class="review-item"><div class="review-item-top"><strong class="review-item-name">${esc(row.customer_name)}</strong><span class="review-item-rating" aria-label="${Number(row.rating)} de 5 estrelas">${stars}</span></div><p class="review-item-product">${esc(row.product_name)}</p><p class="review-item-comment">${esc(row.comment)}</p></article>`;
    }).join("");
  }

  async function loadReviews() {
    try {
      list.innerHTML = '<p class="reviews-empty">Carregando comentários...</p>';
      const client = await getClient();
      const { data, error } = await client.from("product_reviews").select("id,customer_name,product_name,rating,comment,created_at").order("created_at", { ascending: false }).limit(20);
      if (error) throw error;
      renderReviews(data || []);
    } catch (error) {
      console.error("Não foi possível carregar os comentários:", error);
      list.innerHTML = '<p class="reviews-empty">Os comentários ainda não estão conectados. A responsável precisa aplicar o arquivo SQL incluído neste ZIP no Supabase.</p>';
    }
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const data = new FormData(form);
    if (String(data.get("website") || "").trim()) return;
    const customerName = String(data.get("customer_name") || "").trim();
    const productName = String(data.get("product_name") || "").trim();
    const comment = String(data.get("comment") || "").trim();
    const rating = Number(data.get("rating"));
    if (!customerName || !productName || !comment || !Number.isInteger(rating) || rating < 1 || rating > 5) {
      say("Preencha todos os campos para enviar seu comentário.", true);
      return;
    }
    const submit = form.querySelector('button[type="submit"]');
    submit.disabled = true;
    submit.textContent = "Enviando...";
    say("");
    try {
      const client = await getClient();
      const { error } = await client.from("product_reviews").insert({ customer_name: customerName, product_name: productName, rating, comment });
      if (error) throw error;
      form.reset();
      say("Obrigada por compartilhar sua experiência! Seu comentário foi publicado.");
      await loadReviews();
    } catch (error) {
      console.error("Não foi possível enviar o comentário:", error);
      say("Não foi possível enviar. Confira se o SQL de comentários já foi aplicado no Supabase e tente novamente.", true);
    } finally {
      submit.disabled = false;
      submit.innerHTML = 'Enviar comentário <span aria-hidden="true">↗</span>';
    }
  });
})();
