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
  const btnS = "padding:4px 9px;border-radius:6px;border:1px solid #444;background:transparent;color:inherit;cursor:pointer";

  /* Cambia de lugar dos productos en el catálogo (intercambia su "orden") */
  async function mover(i, dir) {
    const a = data[i], b = data[i + dir];
    if (!b) return;
    const oa = a.orden, ob = b.orden === a.orden ? a.orden + dir : b.orden;
    const r1 = await sb.from("productos").update({ orden: ob }).eq("id", a.id);
    const r2 = await sb.from("productos").update({ orden: oa }).eq("id", b.id);
    if (r1.error || r2.error) { alert("No se pudo mover: " + (r1.error || r2.error).message); return; }
    pintarProductos(cont);
  }

  const filas = [];
  data.forEach((p, i) => {
    const ok = h("span", { class: "adm-saved" });
    const guardar = async cambios => {
      ok.textContent = "Guardando…";
      const { error } = await sb.from("productos").update(cambios).eq("id", p.id);
      ok.textContent = error ? "Error" : "Guardado ✓";
      setTimeout(() => ok.textContent = "", 2000);
      return !error;
    };
    const portada = h("img", { src: (p.imagenes && p.imagenes[0]) || "", alt: "" });

    /* Fila desplegable para ordenar las fotos del producto */
    const fotosCelda = h("td", { colspan: "6" });
    const fotosFila = h("tr", { hidden: true }, fotosCelda);
    const pintarFotos = () => {
      const imgs = p.imagenes || [];
      const mov = async (j, d) => {
        const k = j + d;
        if (k < 0 || k >= imgs.length) return;
        const n = imgs.slice(); [n[j], n[k]] = [n[k], n[j]];
        if (await guardar({ imagenes: n })) { p.imagenes = n; portada.src = n[0] || ""; pintarFotos(); }
      };
      const hacerPortada = async j => {
        const n = imgs.slice(); const [x] = n.splice(j, 1); n.unshift(x);
        if (await guardar({ imagenes: n })) { p.imagenes = n; portada.src = n[0] || ""; pintarFotos(); }
      };
      fotosCelda.replaceChildren(
        h("p", { class: "muted", text: "La primera foto es la portada. Usá las flechas para cambiar el orden; se guarda solo." }),
        h("div", { style: "display:flex;flex-wrap:wrap;gap:12px;padding:6px 0 12px" },
          imgs.map((src, j) => h("div", { style: "display:flex;flex-direction:column;align-items:center;gap:6px;width:110px" },
            h("img", { src, alt: "", style: "width:110px;height:110px;object-fit:cover;border-radius:8px;border:" + (j === 0 ? "2px solid #e32636" : "1px solid #444") }),
            h("span", { style: "font-size:12px", text: j === 0 ? "Portada" : "Foto " + (j + 1) }),
            h("div", { style: "display:flex;gap:4px" },
              h("button", { style: btnS, disabled: j === 0, title: "Mover a la izquierda", onclick: () => mov(j, -1) }, "◀"),
              j > 0 ? h("button", { style: btnS, title: "Poner de portada", onclick: () => hacerPortada(j) }, "★") : null,
              h("button", { style: btnS, disabled: j === imgs.length - 1, title: "Mover a la derecha", onclick: () => mov(j, 1) }, "▶"))))));
    };

    filas.push(h("tr", {},
      h("td", { class: "hide-sm" }, portada),
      h("td", {}, p.nombre, h("br"),
        h("button", { style: btnS + ";margin-top:6px", onclick: () => { fotosFila.hidden = !fotosFila.hidden; if (!fotosFila.hidden) pintarFotos(); } },
          "Ordenar fotos (" + ((p.imagenes || []).length) + ")")),
      h("td", {}, h("input", { type: "number", min: "0", step: "500", value: p.precio ?? "", "aria-label": "Precio de " + p.nombre,
        onchange: e => guardar({ precio: e.target.value === "" ? null : Math.round(Number(e.target.value)) }) })),
      h("td", {}, h("input", { type: "checkbox", checked: p.activo, "aria-label": "Mostrar " + p.nombre + " en la tienda",
        onchange: e => guardar({ activo: e.target.checked }) })),
      h("td", { style: "white-space:nowrap" },
        h("button", { style: btnS, disabled: i === 0, title: "Subir en el catálogo", onclick: () => mover(i, -1) }, "▲"), " ",
        h("button", { style: btnS, disabled: i === data.length - 1, title: "Bajar en el catálogo", onclick: () => mover(i, 1) }, "▼")),
      h("td", {}, ok)));
    filas.push(fotosFila);
  });

  cont.replaceChildren(
    h("p", { class: "muted", text: "Cambiá el precio y tocá fuera del campo para guardar. Vacío = \"Consultar precio\". Con ▲▼ cambiás el orden del catálogo y con \"Ordenar fotos\" el orden de las fotos. Los cambios se ven en la tienda al recargar." }),
    h("table", { class: "adm-table" },
      h("thead", {}, h("tr", {}, h("th", { class: "hide-sm" }), h("th", { text: "Producto" }), h("th", { text: "Precio ($)" }), h("th", { text: "Visible" }), h("th", { text: "Orden" }), h("th", {}))),
      h("tbody", {}, filas)));
}

sb.auth.onAuthStateChange(() => {});
iniciar();
