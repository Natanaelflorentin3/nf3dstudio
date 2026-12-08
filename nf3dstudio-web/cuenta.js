/* =========================================================
   NF3D Studio · Cuentas, favoritos, carrito y pedidos (Supabase)
   La página se ve igual sin iniciar sesión. Para guardar favoritos
   o confirmar un pedido se pide entrar con Google o con email.
========================================================= */
import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const SUPABASE_URL = "https://tlzmzusfmapulpkjkfpb.supabase.co";
const SUPABASE_KEY = "sb_publishable_oB2Xk8zzQXSqLLKQJLus1w_TLHRCOub"; // clave pública (segura con RLS)

const sb = createClient(SUPABASE_URL, SUPABASE_KEY);
const NF = window.NF3D || {};
const CART_KEY = "nf3d_carrito";

const ESTADOS = {
  pendiente:   { txt: "Pendiente",   cls: "st-gray"   },
  confirmado:  { txt: "Confirmado",  cls: "st-blue"   },
  imprimiendo: { txt: "Imprimiendo", cls: "st-yellow" },
  listo:       { txt: "Listo",       cls: "st-teal"   },
  entregado:   { txt: "Entregado",   cls: "st-green"  },
  cancelado:   { txt: "Cancelado",   cls: "st-red"    }
};

let user = null;
let perfil = null;
let favoritos = new Set();
let productosDB = null; // productos traídos de la base

/* ---------- Utilidades ---------- */
const $ = (sel, root = document) => root.querySelector(sel);
const pesos = n => (n == null ? "A cotizar" : "$" + Number(n).toLocaleString("es-AR"));
function h(tag, attrs = {}, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === "class") n.className = v;
    else if (k === "text") n.textContent = v;
    else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
    else n.setAttribute(k, v === true ? "" : v);
  }
  kids.flat().forEach(c => c != null && n.append(c.nodeType ? c : document.createTextNode(c)));
  return n;
}
function toast(msg) {
  const t = h("div", { class: "nf-toast", role: "status", text: msg });
  document.body.append(t);
  setTimeout(() => t.classList.add("show"), 10);
  setTimeout(() => { t.classList.remove("show"); setTimeout(() => t.remove(), 300); }, 3200);
}
const prodById = id => (NF.PRODUCTS || []).find(p => p.id === id);

/* ---------- Catálogo desde la base (con respaldo en script.js) ---------- */
async function cargarProductos() {
  const { data, error } = await sb.from("productos").select("*").eq("activo", true).order("orden");
  if (error || !data || !data.length || !NF.PRODUCTS) return;
  productosDB = data;
  const lista = data.map(p => ({
    id: p.id, name: p.nombre, tag: p.tag || "", category: p.categorias || [],
    price: p.precio != null ? pesos(p.precio) : "",
    oldPrice: p.precio_anterior != null ? pesos(p.precio_anterior) : undefined,
    featured: p.destacado, launch: p.lanzamiento,
    medidas: p.medidas || "", colores: p.colores || "", material: p.material || "",
    desc: p.descripcion || "", images: p.imagenes && p.imagenes.length ? p.imagenes : ["assets/logo.svg"],
    video: p.video || undefined, videoPoster: p.video_poster || undefined
  }));
  NF.PRODUCTS.splice(0, NF.PRODUCTS.length, ...lista);
  NF.renderCatalog();
}

/* ---------- Carrito (se guarda en este navegador) ---------- */
function leerCarrito() { try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch { return []; } }
function guardarCarrito(c) { try { localStorage.setItem(CART_KEY, JSON.stringify(c)); } catch {} pintarContador(); }
function agregarAlCarrito(id) {
  const c = leerCarrito();
  const it = c.find(x => x.id === id);
  if (it) it.cantidad = Math.min(50, it.cantidad + 1); else c.push({ id, cantidad: 1, color: "" });
  guardarCarrito(c);
  const p = prodById(id);
  toast("Agregado al carrito: " + (p ? p.name : id));
  if (NF.track) NF.track("add_to_cart", { product_id: id });
}
function pintarContador() {
  const n = leerCarrito().reduce((a, x) => a + x.cantidad, 0);
  const b = $("#nfCartCount");
  if (b) { b.textContent = n; b.hidden = n === 0; }
}

/* ---------- Cabecera: botones Ingresar / Mi cuenta / Carrito ---------- */
function armarCabecera() {
  const nav = $(".site-header .nav");
  if (!nav || $("#nfUserArea")) return;
  const area = h("div", { class: "nf-user-area", id: "nfUserArea" },
    h("button", { class: "nf-icon-btn", id: "nfCartBtn", "aria-label": "Ver carrito", onclick: abrirCarrito },
      iconCart(), h("span", { class: "nf-badge", id: "nfCartCount", hidden: true, text: "0" })),
    h("button", { class: "btn btn-red btn-sm nf-login-btn", id: "nfLoginBtn", onclick: () => abrirLogin() }, "Ingresar"),
    h("button", { class: "nf-avatar-btn", id: "nfAccountBtn", hidden: true, "aria-label": "Mi cuenta", onclick: abrirCuenta })
  );
  nav.append(area);
  pintarContador();
}
function pintarUsuario() {
  const login = $("#nfLoginBtn"), acc = $("#nfAccountBtn");
  if (!login) return;
  login.hidden = !!user;
  acc.hidden = !user;
  if (user) {
    const nombre = (perfil && perfil.nombre) || user.email || "Mi cuenta";
    const foto = (perfil && perfil.avatar) || user.user_metadata?.avatar_url;
    acc.replaceChildren(
      foto ? h("img", { src: foto, alt: "", referrerpolicy: "no-referrer" }) : h("span", { class: "nf-initial", text: nombre[0].toUpperCase() }),
      h("span", { class: "nf-acc-name", text: nombre.split(" ")[0] })
    );
  }
  pintarFavoritos();
}

/* ---------- Botones en cada tarjeta: favorito + agregar al carrito ---------- */
function decorarTarjetas() {
  document.querySelectorAll(".card[data-id]").forEach(card => {
    if (card.querySelector(".nf-fav")) return;
    const id = card.dataset.id;
    const fav = h("button", { class: "nf-fav", type: "button", "aria-label": "Guardar en favoritos", "aria-pressed": "false",
      onclick: e => { e.stopPropagation(); toggleFavorito(id); } }, iconHeart());
    card.querySelector(".card-media")?.after(fav);
    const foot = card.querySelector(".card-foot");
    const add = h("button", { class: "btn btn-ghost btn-sm nf-add", type: "button", onclick: () => agregarAlCarrito(id) }, "+ Carrito");
    if (foot) foot.append(add); else card.querySelector(".card-body")?.append(h("div", { class: "card-foot" }, add));
  });
  pintarFavoritos();
}
function pintarFavoritos() {
  document.querySelectorAll(".card[data-id]").forEach(card => {
    const b = card.querySelector(".nf-fav");
    if (!b) return;
    const on = favoritos.has(card.dataset.id);
    b.classList.toggle("on", on);
    b.setAttribute("aria-pressed", String(on));
    b.setAttribute("aria-label", on ? "Quitar de favoritos" : "Guardar en favoritos");
  });
}
async function cargarFavoritos() {
  favoritos = new Set();
  if (user) {
    const { data } = await sb.from("favoritos").select("producto_id");
    (data || []).forEach(f => favoritos.add(f.producto_id));
  }
  pintarFavoritos();
}
async function toggleFavorito(id) {
  if (!user) { abrirLogin("Iniciá sesión para guardar tus favoritos."); return; }
  if (favoritos.has(id)) {
    favoritos.delete(id); pintarFavoritos();
    const { error } = await sb.from("favoritos").delete().eq("producto_id", id);
    if (error) { favoritos.add(id); pintarFavoritos(); toast("No se pudo quitar. Probá de nuevo."); }
  } else {
    favoritos.add(id); pintarFavoritos();
    const { error } = await sb.from("favoritos").insert({ producto_id: id });
    if (error) { favoritos.delete(id); pintarFavoritos(); toast("No se pudo guardar. Probá de nuevo."); }
    else toast("Guardado en favoritos ♥");
  }
}

/* ---------- Ventanas (modal y panel lateral) ---------- */
let ultimoFoco = null;
function abrirPanel(titulo, contenido, tipo = "drawer") {
  cerrarPanel();
  ultimoFoco = document.activeElement;
  const cerrar = h("button", { class: "nf-close", "aria-label": "Cerrar", onclick: cerrarPanel }, "✕");
  const caja = h("div", { class: tipo === "modal" ? "nf-modal" : "nf-drawer", role: "dialog", "aria-modal": "true", "aria-label": titulo },
    h("div", { class: "nf-panel-head" }, h("h3", { text: titulo }), cerrar),
    h("div", { class: "nf-panel-body" }, contenido));
  const fondo = h("div", { class: "nf-overlay", id: "nfOverlay", onclick: e => { if (e.target === fondo) cerrarPanel(); } }, caja);
  document.body.append(fondo);
  document.body.style.overflow = "hidden";
  cerrar.focus();
}
function cerrarPanel() {
  const o = $("#nfOverlay");
  if (!o) return;
  o.remove();
  document.body.style.overflow = "";
  if (ultimoFoco && ultimoFoco.focus) ultimoFoco.focus();
}
document.addEventListener("keydown", e => { if (e.key === "Escape" && $("#nfOverlay")) cerrarPanel(); });

/* ---------- Ingresar / Registrarse ---------- */
function abrirLogin(aviso, modo = "login") {
  const msg = h("p", { class: "nf-msg", role: "alert" });
  const email = h("input", { type: "email", required: true, autocomplete: "email", placeholder: "tu@email.com" });
  const pass = h("input", { type: "password", required: true, minlength: "6", autocomplete: modo === "login" ? "current-password" : "new-password", placeholder: "Contraseña (mínimo 6)" });
  const nombre = h("input", { type: "text", autocomplete: "name", placeholder: "Tu nombre" });
  const registro = modo === "registro";
  const form = h("form", { class: "nf-form", onsubmit: async e => {
      e.preventDefault();
      msg.textContent = ""; msg.className = "nf-msg";
      const btn = form.querySelector("button[type=submit]"); btn.disabled = true;
      try {
        if (registro) {
          const { data, error } = await sb.auth.signUp({ email: email.value.trim(), password: pass.value,
            options: { data: { full_name: nombre.value.trim() }, emailRedirectTo: location.origin + location.pathname } });
          if (error) throw error;
          if (!data.session) { msg.className = "nf-msg ok"; msg.textContent = "¡Listo! Te mandamos un email para confirmar tu cuenta. Abrilo y después ingresá."; }
          else cerrarPanel();
        } else {
          const { error } = await sb.auth.signInWithPassword({ email: email.value.trim(), password: pass.value });
          if (error) throw error;
          cerrarPanel();
        }
      } catch (err) {
        msg.textContent = traducirError(err);
      } finally { btn.disabled = false; }
    } },
    registro ? h("label", {}, "Nombre", nombre) : null,
    h("label", {}, "Email", email),
    h("label", {}, "Contraseña", pass),
    h("button", { class: "btn btn-red", type: "submit" }, registro ? "Crear cuenta" : "Ingresar"),
    msg
  );
  const google = h("button", { class: "nf-google", type: "button", onclick: async () => {
      if (NF.track) NF.track("login_google_click", {});
      const { error } = await sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: location.origin + location.pathname } });
      if (error) { msg.textContent = traducirError(error); }
    } }, iconGoogle(), "Continuar con Google");
  const cambiar = h("p", { class: "nf-switch" },
    registro ? "¿Ya tenés cuenta? " : "¿No tenés cuenta? ",
    h("button", { type: "button", class: "nf-link", onclick: () => abrirLogin(aviso, registro ? "login" : "registro") }, registro ? "Ingresá" : "Registrate"));
  abrirPanel(registro ? "Crear cuenta" : "Ingresar", h("div", {},
    aviso ? h("p", { class: "nf-aviso", text: aviso }) : null,
    google,
    h("div", { class: "nf-sep" }, h("span", { text: "o con tu email" })),
    form, cambiar,
    h("p", { class: "nf-legal" }, "Al ingresar aceptás nuestra ", h("a", { href: "privacidad.html" }, "política de privacidad"), ".")
  ), "modal");
}
function traducirError(err) {
  const m = (err && err.message) || "";
  if (/Invalid login credentials/i.test(m)) return "Email o contraseña incorrectos.";
  if (/Email not confirmed/i.test(m)) return "Todavía no confirmaste tu email. Revisá tu casilla (y spam).";
  if (/already registered/i.test(m)) return "Ese email ya tiene cuenta. Probá ingresar.";
  if (/Password should be/i.test(m)) return "La contraseña tiene que tener al menos 6 caracteres.";
  if (/rate limit/i.test(m)) return "Demasiados intentos. Esperá un momento y probá de nuevo.";
  return m || "Algo salió mal. Probá de nuevo.";
}

/* ---------- Carrito ---------- */
function abrirCarrito() {
  const c = leerCarrito();
  if (!c.length) {
    abrirPanel("Tu carrito", h("div", { class: "nf-empty" },
      h("p", { text: "Tu carrito está vacío." }),
      h("a", { class: "btn btn-red", href: "#catalogo", onclick: cerrarPanel }, "Ver catálogo")));
    return;
  }
  const lista = h("ul", { class: "nf-cart-list" });
  let total = 0, aCotizar = false;
  c.forEach((it, i) => {
    const p = prodById(it.id);
    const db = productosDB && productosDB.find(x => x.id === it.id);
    const precio = db ? db.precio : (p && p.price ? Number(String(p.price).replace(/\D/g, "")) : null);
    if (precio == null) aCotizar = true; else total += precio * it.cantidad;
    const color = h("input", { type: "text", value: it.color || "", placeholder: "Color (opcional)", maxlength: "60",
      onchange: e => { const cc = leerCarrito(); cc[i].color = e.target.value; guardarCarrito(cc); } });
    lista.append(h("li", { class: "nf-cart-item" },
      p ? h("img", { src: p.images[0], alt: "" }) : null,
      h("div", { class: "nf-ci-info" },
        h("strong", { text: p ? p.name : it.id }),
        h("span", { class: "muted", text: pesos(precio) + (it.cantidad > 1 ? " c/u" : "") }),
        color),
      h("div", { class: "nf-qty" },
        h("button", { type: "button", "aria-label": "Menos", onclick: () => cambiarCantidad(i, -1) }, "−"),
        h("span", { text: String(it.cantidad) }),
        h("button", { type: "button", "aria-label": "Más", onclick: () => cambiarCantidad(i, 1) }, "+")),
      h("button", { class: "nf-remove", type: "button", "aria-label": "Quitar", onclick: () => cambiarCantidad(i, -999) }, "✕")
    ));
  });
  const tel = h("input", { type: "tel", placeholder: "Tu WhatsApp (ej: 341 555 1234)", maxlength: "30", value: (perfil && perfil.telefono) || "" });
  const notas = h("textarea", { rows: "3", maxlength: "500", placeholder: "Notas: colores, nombre para personalizar, cuándo lo necesitás…" });
  const msg = h("p", { class: "nf-msg", role: "alert" });
  const confirmar = h("button", { class: "btn btn-red nf-full", type: "button", onclick: async () => {
      if (!user) { abrirLogin("Iniciá sesión para confirmar tu pedido. Tu carrito queda guardado."); return; }
      confirmar.disabled = true; msg.textContent = "";
      // Se abre la pestaña ya mismo (dentro del toque) para que el navegador no la bloquee
      const ventana = window.open("", "_blank");
      const carrito = leerCarrito();
      const items = carrito.map(x => ({ producto_id: x.id, cantidad: x.cantidad, color: x.color || null }));
      const { data: id, error } = await sb.rpc("crear_pedido", { items, notas: notas.value.trim() || null, telefono: tel.value.trim() || null });
      confirmar.disabled = false;
      if (error) { if (ventana) ventana.close(); msg.textContent = traducirError(error); return; }
      if (tel.value.trim() && perfil) { sb.from("perfiles").update({ telefono: tel.value.trim() }).eq("id", user.id).then(() => {}); perfil.telefono = tel.value.trim(); }
      const texto = mensajePedido(id, carrito, total, aCotizar, notas.value.trim(), tel.value.trim());
      const url = NF.waLink ? NF.waLink(texto) : "#";
      guardarCarrito([]);
      if (NF.track) NF.track("purchase_request", { pedido_id: id });
      if (ventana) ventana.location.href = url;
      abrirPanel("¡Pedido enviado!", h("div", { class: "nf-empty" },
        h("p", { class: "nf-big", text: "Pedido #" + id }),
        h("p", { text: "Ya quedó registrado. Se abrió WhatsApp con el detalle: tocá enviar para que te confirmemos colores, precio final y entrega. Podés seguir el estado en Mi cuenta." }),
        h("a", { class: "btn btn-red", href: url, target: "_blank", rel: "noopener" }, ventana ? "Abrir WhatsApp de nuevo" : "Enviar pedido por WhatsApp"),
        h("button", { class: "btn btn-ghost", type: "button", onclick: abrirCuenta }, "Ver mis pedidos")));
    } }, user ? "Confirmar y enviar por WhatsApp" : "Ingresar y confirmar pedido");
  abrirPanel("Tu carrito", h("div", {},
    lista,
    h("div", { class: "nf-total" }, h("span", { text: "Total" }), h("strong", { text: pesos(total) + (aCotizar ? " + a cotizar" : "") })),
    h("label", { class: "nf-field" }, "WhatsApp de contacto", tel),
    h("label", { class: "nf-field" }, "Notas del pedido", notas),
    confirmar, msg,
    h("p", { class: "nf-legal", text: "No se cobra nada en la web: al confirmar se abre WhatsApp con tu pedido y te confirmamos precio y entrega antes de imprimir." })
  ));
}
function mensajePedido(id, carrito, total, aCotizar, notas, tel) {
  const lineas = carrito.map(x => {
    const p = prodById(x.id);
    const db = productosDB && productosDB.find(d => d.id === x.id);
    const precio = db ? db.precio : null;
    return "• " + x.cantidad + " × " + (p ? p.name : x.id) + (x.color ? " (" + x.color + ")" : "") + (precio != null ? " — " + pesos(precio * x.cantidad) : "");
  });
  const nombre = (perfil && perfil.nombre) || (user && user.email) || "";
  return ["Hola! Hice el pedido #" + id + " en la web de NF3D Studio:", "", ...lineas, "",
    "Total: " + pesos(total) + (aCotizar ? " + a cotizar" : ""),
    notas ? "Notas: " + notas : null,
    nombre ? "Nombre: " + nombre : null,
    tel ? "Mi WhatsApp: " + tel : null].filter(l => l != null).join("\n");
}
function cambiarCantidad(i, d) {
  const c = leerCarrito();
  if (!c[i]) return;
  c[i].cantidad += d;
  if (c[i].cantidad <= 0) c.splice(i, 1);
  else c[i].cantidad = Math.min(50, c[i].cantidad);
  guardarCarrito(c);
  abrirCarrito();
}

/* ---------- Mi cuenta: pedidos y favoritos ---------- */
async function abrirCuenta() {
  if (!user) { abrirLogin(); return; }
  const cuerpo = h("div", { class: "nf-account" }, h("p", { class: "muted", text: "Cargando…" }));
  abrirPanel("Mi cuenta", cuerpo);
  const [{ data: pedidos }, favs] = await Promise.all([
    sb.from("pedidos").select("id, estado, total, creado, notas, items_pedido(nombre, cantidad, color, precio_unitario)").eq("user_id", user.id).order("creado", { ascending: false }),
    Promise.resolve([...favoritos])
  ]);
  const nombre = (perfil && perfil.nombre) || user.email;
  cuerpo.replaceChildren(
    h("div", { class: "nf-hello" },
      h("div", {}, h("strong", { text: nombre }), h("span", { class: "muted", text: user.email })),
      h("button", { class: "btn btn-ghost btn-sm", type: "button", onclick: async () => { await sb.auth.signOut(); cerrarPanel(); toast("Cerraste sesión."); } }, "Cerrar sesión")),
    perfil && perfil.es_admin ? h("a", { class: "btn btn-red nf-full", href: "admin.html" }, "Panel de administración") : null,
    h("h4", { text: "Mis pedidos" }),
    (pedidos && pedidos.length) ? h("ul", { class: "nf-orders" }, pedidos.map(p => {
      const st = ESTADOS[p.estado] || { txt: p.estado, cls: "st-gray" };
      return h("li", { class: "nf-order" },
        h("div", { class: "nf-order-head" },
          h("strong", { text: "Pedido #" + p.id }),
          h("span", { class: "nf-status " + st.cls, text: st.txt })),
        h("span", { class: "muted", text: new Date(p.creado).toLocaleDateString("es-AR", { day: "numeric", month: "long", year: "numeric" }) }),
        h("ul", { class: "nf-order-items" }, (p.items_pedido || []).map(it =>
          h("li", { text: it.cantidad + " × " + it.nombre + (it.color ? " (" + it.color + ")" : "") }))),
        h("div", { class: "nf-order-total", text: "Total: " + pesos(p.total) }),
        progreso(p.estado));
    })) : h("p", { class: "muted", text: "Todavía no hiciste pedidos." }),
    h("h4", { text: "Mis favoritos" }),
    favs.length ? h("ul", { class: "nf-favs" }, favs.map(id => {
      const p = prodById(id);
      if (!p) return null;
      return h("li", {},
        h("img", { src: p.images[0], alt: "" }),
        h("span", { text: p.name }),
        h("button", { class: "btn btn-ghost btn-sm", type: "button", onclick: () => agregarAlCarrito(id) }, "+ Carrito"));
    })) : h("p", { class: "muted", text: "Tocá el ♥ en un producto para guardarlo acá." })
  );
}
function progreso(estado) {
  const pasos = ["pendiente", "confirmado", "imprimiendo", "listo", "entregado"];
  if (estado === "cancelado") return null;
  const idx = pasos.indexOf(estado);
  return h("ol", { class: "nf-progress", "aria-label": "Avance del pedido" }, pasos.map((p, i) =>
    h("li", { class: i <= idx ? "done" : "", text: ESTADOS[p].txt })));
}

/* ---------- Sesión ---------- */
async function alCambiarSesion(session) {
  user = session ? session.user : null;
  perfil = null;
  if (user) {
    const { data } = await sb.from("perfiles").select("*").eq("id", user.id).maybeSingle();
    perfil = data;
  }
  pintarUsuario();
  await cargarFavoritos();
}

/* ---------- Íconos ---------- */
function svg(path, extra = "") {
  const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true");
  s.innerHTML = path + extra;
  return s;
}
const iconCart = () => svg('<path d="M3 4h2l2.4 11.2a1 1 0 0 0 1 .8h9.2a1 1 0 0 0 1-.8L20 8H6"/><circle cx="9" cy="20" r="1.4"/><circle cx="17" cy="20" r="1.4"/>');
const iconHeart = () => svg('<path d="M12 20.5s-7.5-4.6-9.2-9.4C1.6 7.7 3.9 4.5 7.3 4.5c2 0 3.5 1.1 4.7 2.8 1.2-1.7 2.7-2.8 4.7-2.8 3.4 0 5.7 3.2 4.5 6.6-1.7 4.8-9.2 9.4-9.2 9.4Z"/>');
function iconGoogle() {
  const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  s.setAttribute("viewBox", "0 0 48 48"); s.setAttribute("aria-hidden", "true");
  s.innerHTML = '<path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/>';
  return s;
}

/* ---------- Arranque ---------- */
armarCabecera();
decorarTarjetas();
document.addEventListener("catalog:rendered", decorarTarjetas);
window.addEventListener("storage", e => { if (e.key === CART_KEY) pintarContador(); });

sb.auth.onAuthStateChange((_evento, session) => { setTimeout(() => alCambiarSesion(session), 0); });
const { data: { session } } = await sb.auth.getSession();
await alCambiarSesion(session);
cargarProductos();
