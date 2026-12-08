/* NF3D Studio · Panel de administración (solo para cuentas con es_admin = true) */
import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

const sb = createClient("https://tlzmzusfmapulpkjkfpb.supabase.co", "sb_publishable_oB2Xk8zzQXSqLLKQJLus1w_TLHRCOub");
const app = document.getElementById("app");
const ESTADOS = ["pendiente", "confirmado", "imprimiendo", "listo", "entregado", "cancelado"];
const NOMBRES = { pendiente: "Pendiente", confirmado: "Confirmado", imprimiendo: "Imprimiendo", listo: "Listo", entregado: "Entregado", cancelado: "Cancelado" };
const CLASES = { pendiente: "st-gray", confirmado: "st-blue", imprimiendo: "st-yellow", listo: "st-teal", entregado: "st-green", cancelado: "st-red" };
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

let tab = "pedidos", filtro = "activos";

async function iniciar() {
  const { data: { session } } = await sb.auth.getSession();
  if (!session) {
    app.replaceChildren(h("h1", { text: "Panel" }), h("p", { class: "adm-msg" }, "Iniciá sesión en la tienda con tu cuenta de administrador. ", h("a", { href: "index.html" }, "Ir a la tienda")));
    return;
  }
  const { data: perfil } = await sb.from("perfiles").select("es_admin, nombre").eq("id", session.user.id).maybeSingle();
  if (!perfil || !perfil.es_admin) {
    app.replaceChildren(h("h1", { text: "Panel" }), h("p", { class: "adm-msg", text: "Esta cuenta no tiene permiso de administrador." }));
    return;
  }
  pintar();
}

function pintar() {
  const tabs = h("div", { class: "adm-tabs" },
    h("button", { class: tab === "pedidos" ? "on" : "", onclick: () => { tab = "pedidos"; pintar(); } }, "Pedidos"),
    h("button", { class: tab === "productos" ? "on" : "", onclick: () => { tab = "productos"; pintar(); } }, "Productos y precios"));
  const cont = h("div", {}, h("p", { class: "adm-msg", text: "Cargando…" }));
  app.replaceChildren(h("h1", { text: "Panel NF3D Studio" }), tabs, cont);
  (tab === "pedidos" ? pintarPedidos : pintarProductos)(cont);
}

async function pintarPedidos(cont) {
  let q = sb.from("pedidos").select("id, estado, total, notas, telefono, creado, perfiles(nombre, email, telefono), items_pedido(nombre, cantidad, color, precio_unitario)").order("creado", { ascending: false }).limit(200);
  if (filtro === "activos") q = q.in("estado", ["pendiente", "confirmado", "imprimiendo", "listo"]);
  else if (filtro !== "todos") q = q.eq("estado", filtro);
  const { data, error } = await q;
  const filtros = h("div", { class: "adm-filters" },
    [["activos", "Activos"], ["todos", "Todos"], ...ESTADOS.map(e => [e, NOMBRES[e]])].map(([k, t]) =>
      h("button", { class: filtro === k ? "on" : "", onclick: () => { filtro = k; pintar(); } }, t)));
  if (error) { cont.replaceChildren(filtros, h("p", { class: "adm-msg", text: "Error: " + error.message })); return; }
  if (!data.length) { cont.replaceChildren(filtros, h("p", { class: "adm-msg", text: "No hay pedidos con ese filtro." })); return; }
  cont.replaceChildren(filtros, h("div", { class: "adm-list" }, data.map(p => {
    const cli = p.perfiles || {};
    const tel = p.telefono || cli.telefono;
    const sel = h("select", { "aria-label": "Estado del pedido " + p.id, onchange: async e => {
        const nuevo = e.target.value;
        sel.disabled = true;
        const { error } = await sb.from("pedidos").update({ estado: nuevo }).eq("id", p.id);
        sel.disabled = false;
        if (error) { alert("No se pudo cambiar: " + error.message); e.target.value = p.estado; return; }
        p.estado = nuevo; badge.className = "nf-status " + CLASES[nuevo]; badge.textContent = NOMBRES[nuevo];
      } }, ESTADOS.map(e => h("option", { value: e, selected: e === p.estado }, NOMBRES[e])));
    const badge = h("span", { class: "nf-status " + CLASES[p.estado], text: NOMBRES[p.estado] });
    const waTxt = "Hola " + (cli.nombre ? cli.nombre.split(" ")[0] : "") + "! Te escribo de NF3D Studio por tu pedido #" + p.id + ".";
    return h("article", { class: "adm-order" },
      h("div", {},
        h("h3", { text: "Pedido #" + p.id + " " }), badge,
        h("p", { class: "meta", text: new Date(p.creado).toLocaleString("es-AR") + " · " + (cli.nombre || "") + " · " + (cli.email || "") }),
        h("ul", {}, (p.items_pedido || []).map(it => h("li", { text: it.cantidad + " × " + it.nombre + (it.color ? " (" + it.color + ")" : "") + " — " + pesos(it.precio_unitario) }))),
        p.notas ? h("p", { class: "meta", text: "Notas: " + p.notas }) : null),
      h("div", { class: "adm-side" },
        h("span", { class: "adm-total", text: pesos(p.total) }),
        sel,
        tel ? h("a", { class: "btn btn-ghost btn-sm", target: "_blank", rel: "noopener",
          href: "https://wa.me/" + tel.replace(/\D/g, "").replace(/^0/, "").replace(/^(?!54)/, "549") + "?text=" + encodeURIComponent(waTxt) }, "WhatsApp " + tel) : null));
  })));
}

async function pintarProductos(cont) {
  const { data, error } = await sb.from("productos").select("*").order("orden");
  if (error) { cont.replaceChildren(h("p", { class: "adm-msg", text: "Error: " + error.message })); return; }
  cont.replaceChildren(
    h("p", { class: "muted", text: "Cambiá el precio y tocá fuera del campo para guardar. Vacío = \"Consultar precio\". Los cambios se ven en la tienda al recargar." }),
    h("table", { class: "adm-table" },
      h("thead", {}, h("tr", {}, h("th", { class: "hide-sm" }), h("th", { text: "Producto" }), h("th", { text: "Precio ($)" }), h("th", { text: "Visible" }), h("th", {}))),
      h("tbody", {}, data.map(p => {
        const ok = h("span", { class: "adm-saved" });
        const guardar = async cambios => {
          ok.textContent = "Guardando…";
          const { error } = await sb.from("productos").update(cambios).eq("id", p.id);
          ok.textContent = error ? "Error" : "Guardado ✓";
          setTimeout(() => ok.textContent = "", 2000);
        };
        return h("tr", {},
          h("td", { class: "hide-sm" }, p.imagenes && p.imagenes[0] ? h("img", { src: p.imagenes[0], alt: "" }) : null),
          h("td", { text: p.nombre }),
          h("td", {}, h("input", { type: "number", min: "0", step: "500", value: p.precio ?? "", "aria-label": "Precio de " + p.nombre,
            onchange: e => guardar({ precio: e.target.value === "" ? null : Math.round(Number(e.target.value)) }) })),
          h("td", {}, h("input", { type: "checkbox", checked: p.activo, "aria-label": "Mostrar " + p.nombre + " en la tienda",
            onchange: e => guardar({ activo: e.target.checked }) })),
          h("td", {}, ok));
      }))));
}

sb.auth.onAuthStateChange(() => {});
iniciar();
