/* =========================================================
   CÓMO EDITAR EL CATÁLOGO
   Todo lo que se ve en las tarjetas sale de la lista PRODUCTS.
   Para cambiar algo, editá el texto entre comillas de ese producto.

   Campos de cada producto:
     name      → nombre
     tag       → etiqueta chica sobre la foto
     category  → lista con: "gamer", "futbol", "decor", "organizadores"
     price     → ej: "$12.000". Si lo dejás vacío ("") dice "Consultar precio"
     medidas   → ej: "12 x 8 x 6 cm". Si está vacío, no se muestra esa fila
     colores   → colores disponibles
     material  → material de impresión
     desc      → descripción corta
     images    → fotos (archivos dentro de la carpeta images/). La primera es la portada
========================================================= */

const WHATSAPP_NUMBER = "5493412633974";

const PRODUCTS = [
  {
    id: "pesebre", name: "Pesebre navideño — Esencia Navideña", tag: "Navidad",
    category: ["decor"], price: "$25.000", featured: true,
    medidas: "", colores: "Blanco, con estrella dorada y tronco marrón", material: "PLA",
    desc: "Conjunto decorativo impreso en 3D: pesebre moderno de la Sagrada Familia, arbolito con estrella dorada y bandeja con borde ondulado.",
    images: ["images/pesebre-1.jpg", "images/pesebre-2.jpg", "images/pesebre-3.jpg", "images/pesebre-4.jpg", "images/pesebre-5.jpg", "images/pesebre-6.jpg"],
    video: "videos/pesebre.mp4", videoPoster: "images/pesebre-video.jpg"
  },
  {
    id: "hoodie", name: "Portalápices Hoodie 3D", tag: "Nuevo",
    category: ["organizadores"], price: "$10.000", featured: true,
    medidas: "", colores: "Negro", material: "",
    desc: "Portalápices con diseño urbano, ideal para lapiceras, lápices y resaltadores.",
    images: ["images/hoodie-portada.webp", "images/hoodie-1.webp", "images/hoodie-2.webp"],
    video: "videos/portalapices-hoodie.mp4", videoPoster: "images/hoodie-video.webp"
  },
  {
    id: "controles", name: "Organizador de controles remotos", tag: "Lanzamiento",
    category: ["organizadores"], price: "$5.000", oldPrice: "$7.000", featured: true,
    medidas: "", colores: "Negro; consultá otros colores", material: "",
    desc: "Tres compartimentos y acabado acanalado para mantener tus controles ordenados.",
    images: ["images/controles-portada.webp", "images/controles-1.webp", "images/controles-2.webp", "images/controles-3.webp", "images/controles-4.webp"]
  },
  {
    id: "spiderman", name: "Spider-Man | String Art 3D", tag: "Nuevo",
    category: ["decor", "gamer"], price: "$14.000", launch: true, featured: true,
    medidas: "", colores: "Negro y blanco", material: "PLA",
    desc: "Arte y tecnología en una misma pieza. Un entramado de filamentos recrea el símbolo de la araña, con efecto visual a contraluz y base de apoyo. Ideal para escritorios y setups gamer. Incluye la base.",
    images: ["images/spiderman-portada.webp", "images/spiderman-frente.webp", "images/spiderman-diagonal.webp", "images/spiderman-tamano.webp"],
    video: "videos/spiderman-string-art.mp4", videoPoster: "images/spiderman-video.webp"
  },
  {
    id: "bandejas-navidad", name: "Bandejitas navideñas 3D", tag: "Navidad",
    category: ["decor"], price: "$3.500", launch: true, featured: true,
    medidas: "", colores: "Rojo", material: "",
    desc: "Bandejitas con forma de arbolito de Navidad, ideales para decorar y organizar pequeños objetos. Por unidad $3.500 · 2 por $6.000 · 3 por $9.000.",
    images: ["images/navidad-0.webp", "images/navidad-1.webp", "images/navidad-2.webp", "images/navidad-3.webp", "images/navidad-4.webp"]
  },
  {
    id: "karambit",
    name: "Karambit 3D | Gaming Skins Edition",
    tag: "Gamer Edition",
    category: ["gamer"], featured: true,
    price: "$10.000", medidas: "", colores: "Rojo y azul", material: "",
    desc: "Reproducciones de skins de videojuegos impresas en 3D, con soporte de exhibición. Piezas decorativas sin filo y no funcionales. Karambit solo $10.000 · con soporte de exhibición $12.000.",
    images: ["images/karambit-gamer-0.webp", "images/karambit-gamer-1.webp", "images/karambit-gamer-2.webp", "images/karambit-gamer-3.webp", "images/karambit-gamer-4.webp", "images/karambit-gamer-5.webp"],
    video: "videos/karambit-gamer.mp4", videoPoster: "images/karambit-gamer-1.webp"
  },
  {
    id: "mate-river",
    name: "Mate River Plate",
    tag: "Mates",
    category: ["futbol"],
    price: "$10.000",
    medidas: "",
    colores: "Blanco, rojo y negro",
    material: "PLA",
    desc: "Mate impreso en multicolor con el escudo del club en relieve. Consultá por otros clubes.",
    images: ["images/mate-river-1.jpg", "images/mate-river-2.jpg", "images/mate-river-3.jpg", "images/mate-river-4.jpg"]
  },
  {
    id: "messi",
    name: "Figura Messi",
    tag: "Figura",
    category: ["decor", "futbol"],
    price: "$15.000",
    medidas: "",
    colores: "Blanco",
    material: "PLA",
    desc: "Figura de colección con base y nombre grabado, ideal para escritorio o vitrina.",
    images: ["images/messi-1.jpg"]
  },
  {
    id: "silueta",
    name: "Cuadro Silueta Circular",
    tag: "Escena",
    category: ["decor"],
    price: "",
    medidas: "",
    colores: "Negro",
    material: "PLA",
    desc: "Escena recortada dentro de un aro circular con base. Se ve increíble a contraluz.",
    images: ["images/silueta-1.jpg", "images/silueta-2.jpg", "images/silueta-3.jpg", "images/silueta-4.jpg"]
  },
  {
    id: "jesus",
    name: "Jesucristo impreso en blanco",
    tag: "Religioso",
    category: ["decor"],
    price: "",
    medidas: "",
    colores: "Blanco",
    material: "PLA",
    desc: "Figura de Jesucristo dentro de un nicho en arco.",
    images: ["images/jesus-1.jpg", "images/jesus-2.jpg"]
  },
  {
    id: "cosmetiquero",
    name: "Organizador de Cosméticos",
    tag: "Organizador",
    category: ["organizadores"],
    price: "",
    medidas: "",
    colores: "Negro",
    material: "PLA",
    desc: "Compartimentos para pinceles, labiales, polvos y accesorios.",
    images: ["images/cosmetiquero-1.jpg", "images/cosmetiquero-2.jpg", "images/cosmetiquero-3.jpg"]
  }
];

/* ---------- Utilidades ---------- */
function waLink(text) {
  return "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(text);
}
function el(tag, attrs, children) {
  const node = document.createElement(tag);
  Object.entries(attrs || {}).forEach(([k, v]) => {
    if (k === "class") node.className = v;
    else if (k === "text") node.textContent = v;
    else node.setAttribute(k, v);
  });
  (children || []).forEach(c => node.appendChild(c));
  return node;
}
function track(event, params) { if (typeof window.gtag === "function") window.gtag("event", event, params); }
function orderMessage(p) { return "Hola! Quiero pedir: " + p.name + (p.price ? " (" + p.price + ")" : ""); }
function priceNode(p) {
  const node = el("div", {class: "price-stack"});
  if (p.oldPrice && p.price) node.appendChild(el("s", {class:"old-price", text:p.oldPrice}));
  node.appendChild(el("span", {class:"price" + (p.price ? "" : " ask"), text:priceLabel(p)}));
  return node;
}
const priceLabel = p => (p.price && p.price.trim()) ? p.price : (p.launch ? "🔥 ¡PRECIO ESPECIAL DE LANZAMIENTO!" : "Consultar precio");

/* Todos los enlaces con data-wa abren WhatsApp con ese mensaje */
document.querySelectorAll("[data-wa]").forEach(a => {
  a.setAttribute("href", waLink(a.dataset.wa));
  a.setAttribute("target", "_blank");
  a.setAttribute("rel", "noopener");
  a.addEventListener("click", () => track("whatsapp_click", {source:a.id || a.textContent.trim()}));
});

/* ---------- Tarjetas ---------- */
const grid = document.getElementById("grid");

function buildCard(p, index) {
  const media = el("button", {
    class: "card-media", type: "button",
    "aria-label": "Ver galería de " + p.name
  }, [
    el("img", { src: p.images[0], alt: p.name, loading: "lazy", width: "800", height: "1000" }),
    el("span", { class: "chip", text: p.tag })
  ]);
  if (p.images.length > 1) {
    const count = el("span", { class: "count" });
    count.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>';
    count.appendChild(document.createTextNode(String(p.images.length)));
    media.appendChild(count);
  }
  if (p.video) media.appendChild(el("span", {class:"video-chip", text:"▶ Video"}));
  media.addEventListener("click", () => openLightbox(index, media));

  const dl = el("dl", { class: "specs" });
  [["Material", p.material], ["Colores", p.colores], ["Medidas", p.medidas]].forEach(([k, v]) => {
    if (v && v.trim()) {
      dl.appendChild(el("dt", { text: k }));
      dl.appendChild(el("dd", { text: v }));
    }
  });

  const hasPrice = p.price && p.price.trim();
  const foot = el("div", { class: "card-foot" }, [
    priceNode(p),
    el("a", {
      class: "btn btn-red btn-sm", text: "Pedir",
      href: waLink(orderMessage(p)), target: "_blank", rel: "noopener"
    })
  ]);

  foot.querySelector("a").addEventListener("click", () => track("whatsapp_click", {product_id:p.id, product_name:p.name}));
  const body = el("div", { class: "card-body" }, [
    el("h3", { text: p.name }),
    el("p", { class: "card-desc", text: p.desc }),
    dl,
    ...(p.exhibition ? [] : [foot])
  ]);

  const card = el("article", { class: "card" }, [media, body]);
  card.dataset.cat = p.category.join(" ");
  card.dataset.id = p.id;
  return card;
}

/* Dibuja el catálogo. cuenta.js lo vuelve a llamar cuando trae los productos y precios desde la base de datos */
function renderCatalog(reapplyFilter) {
  const featuredGrid = document.getElementById("featured-grid");
  grid.replaceChildren();
  featuredGrid.replaceChildren();
  PRODUCTS.forEach((p, i) => { grid.appendChild(buildCard(p, i)); if (p.featured) featuredGrid.appendChild(buildCard(p, i)); });
  document.querySelector(".featured").hidden = !PRODUCTS.some(p => p.featured);
  if (reapplyFilter) {
    const active = document.querySelector(".filter.is-active");
    applyFilter(active ? active.dataset.filter : "all");
  }
  document.dispatchEvent(new CustomEvent("catalog:rendered"));
}
renderCatalog(false);
window.NF3D = { PRODUCTS, waLink, renderCatalog: () => renderCatalog(true), track };

/* ---------- Filtros ---------- */
const filterBtns = document.querySelectorAll(".filter");

function applyFilter(f) {
  filterBtns.forEach(b => {
    const on = b.dataset.filter === f;
    b.classList.toggle("is-active", on);
    b.setAttribute("aria-pressed", String(on));
  });
  grid.querySelectorAll(".card").forEach(c => {
    c.hidden = !(f === "all" || c.dataset.cat.split(" ").includes(f));
  });
}
filterBtns.forEach(b => b.addEventListener("click", () => applyFilter(b.dataset.filter)));

/* Los cuadros de categoría de arriba filtran y bajan al catálogo */
document.querySelectorAll("[data-go-filter]").forEach(t => {
  t.addEventListener("click", () => {
    applyFilter(t.dataset.goFilter);
    document.getElementById("catalogo").scrollIntoView({ behavior: "smooth" });
  });
});

/* ---------- Galería ---------- */
const lb = document.getElementById("lightbox");
const lbVideo = document.getElementById("lbVideo");
const mediaItems = p => [...p.images.map(src => ({src, type:"image"})), ...(p.video ? [{src:p.video, type:"video", poster:p.videoPoster}] : [])];
const lbImage = document.getElementById("lbImage");
const lbTitle = document.getElementById("lbTitle");
const lbThumbs = document.getElementById("lbThumbs");
const lbPrice = document.getElementById("lbPrice");
const lbOrder = document.getElementById("lbOrder");
const lbPrev = document.getElementById("lbPrev");
const lbNext = document.getElementById("lbNext");
let current = null, idx = 0, lastFocus = null;

function renderLightbox() {
  const items = mediaItems(current);
  const item = items[idx];
  lbVideo.pause();
  lbVideo.removeAttribute("src");
  lbVideo.load();
  lbImage.hidden = item.type === "video";
  lbVideo.hidden = item.type !== "video";
  if (item.type === "video") {
    lbVideo.poster = item.poster || current.images[0];
    lbVideo.src = item.src;
    lbVideo.muted = true;
    lbVideo.play().catch(() => {});
    track("product_video_view", {product_id:current.id});
  } else {
    lbImage.src = item.src;
    lbImage.alt = current.name + " — foto " + (idx + 1);
  }
  lbTitle.textContent = current.name;
  lbPrice.replaceChildren(priceNode(current));
  lbOrder.hidden = !!current.exhibition;
  lbPrice.hidden = !!current.exhibition;
  lbOrder.href = current.exhibition ? "#" : waLink(orderMessage(current));
  const many = items.length > 1;
  lbPrev.hidden = !many;
  lbNext.hidden = !many;
  lbThumbs.hidden = !many;
  lbThumbs.replaceChildren(...items.map((m, i) => {
    const b = el("button", {type:"button", "aria-label":m.type === "video" ? "Ver video" : "Ver foto " + (i+1), "aria-pressed":String(i===idx)}, [el("img", {src:m.type === "video" ? (m.poster || current.images[0]) : m.src, alt:""})]);
    if (m.type === "video") b.appendChild(el("span", {class:"thumb-play", text:"▶"}));
    if (i === idx) b.classList.add("is-active");
    b.addEventListener("click", () => {idx=i; renderLightbox();});
    return b;
  }));
}
function openLightbox(productIndex, opener) {
  current = PRODUCTS[productIndex];
  track("product_view", {product_id:current.id, product_name:current.name});
  idx = 0;
  lastFocus = opener || null;
  renderLightbox();
  lb.hidden = false;
  document.body.style.overflow = "hidden";
  document.getElementById("lbClose").focus();
}
function closeLightbox() {
  lbVideo.pause();
  lbVideo.removeAttribute("src");
  lbVideo.load();
  lb.hidden = true;
  document.body.style.overflow = "";
  if (lastFocus) lastFocus.focus();
}
function step(d) {
  idx = (idx + d + mediaItems(current).length) % mediaItems(current).length;
  renderLightbox();
}
document.getElementById("lbClose").addEventListener("click", closeLightbox);
lb.addEventListener("click", e => { if (e.target === lb) closeLightbox(); });
lbPrev.addEventListener("click", () => step(-1));
lbNext.addEventListener("click", () => step(1));
document.addEventListener("keydown", e => {
  if (lb.hidden) return;
  if (e.key === "Escape") closeLightbox();
  if (e.target === lbVideo) return;
  if (e.key === "ArrowLeft" && mediaItems(current).length > 1) step(-1);
  if (e.key === "ArrowRight" && mediaItems(current).length > 1) step(1);
});

/* Deslizar con el dedo en el celular */
let touchX = null;
lbImage.addEventListener("touchstart", e => { touchX = e.touches[0].clientX; }, { passive: true });
lbImage.addEventListener("touchend", e => {
  if (touchX === null || mediaItems(current).length < 2) return;
  const dx = e.changedTouches[0].clientX - touchX;
  if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1);
  touchX = null;
});

lbOrder.addEventListener("click", () => { if(current) track("whatsapp_click", {product_id:current.id, product_name:current.name, source:"gallery"}); });
