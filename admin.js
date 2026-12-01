(() => {
  "use strict";
  const cfg = window.GTV_CONFIG || {};
  const configured = window.supabase && cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY;
  const db = configured ? window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY) : null;
  const $ = (selector) => document.querySelector(selector);
  const tables = {
    canales: {label:"Canales",desc:"Administra canales, logos y enlaces de transmisión.",fields:[
      ["nombre","Nombre","text",true],["descripcion","Descripción","textarea"],["logo_url","URL del logo","url"],["portada_url","URL de portada","url"],["url_transmision","URL de transmisión o página","url",true],["tipo_transmision","Tipo de transmisión","text"],["categoria","Categoría","text"],["activo","Activo","checkbox"],["destacado","Destacado","checkbox"],["orden","Orden","number"]
    ]},
    emisoras: {label:"Emisoras",desc:"Administra emisoras y sus enlaces de audio.",fields:[
      ["nombre","Nombre","text",true],["descripcion","Descripción","textarea"],["logo_url","URL del logo","url"],["url_transmision","URL de transmisión","url",true],["activo","Activa","checkbox"],["destacado","Destacada","checkbox"],["orden","Orden","number"]
    ]},
    noticias: {label:"Noticias",desc:"Crea, edita y publica noticias.",fields:[
      ["titulo","Título","text",true],["slug","Enlace (slug)","text",true],["resumen","Resumen","textarea"],["contenido","Contenido","textarea"],["imagen_url","URL de imagen","url"],["video_url","URL de video","url"],["categoria","Categoría","text"],["autor","Autor","text"],["publicada","Publicada","checkbox"]
    ]},
    programas: {label:"Programas",desc:"Administra programas y horarios.",fields:[
      ["nombre","Nombre","text",true],["descripcion","Descripción","textarea"],["logo_url","URL del logo","url"],["portada_url","URL de portada","url"],["dia_semana","Día de la semana","text"],["hora_inicio","Hora de inicio","time"],["hora_fin","Hora de finalización","time"],["activo","Activo","checkbox"]
    ]},
    podcasts: {label:"Podcasts",desc:"Administra episodios de audio y video.",fields:[
      ["titulo","Título","text",true],["slug","Enlace (slug)","text"],["descripcion","Descripción","textarea"],["portada_url","URL de portada","url"],["audio_url","URL de audio","url"],["video_url","URL de video","url"],["publicado","Publicado","checkbox"]
    ]},
    especiales: {label:"Especiales",desc:"Administra contenidos especiales.",fields:[
      ["titulo","Título","text",true],["slug","Enlace (slug)","text"],["descripcion","Descripción","textarea"],["contenido","Contenido","textarea"],["portada_url","URL de portada","url"],["video_url","URL de video","url"],["publicado","Publicado","checkbox"]
    ]},
    infantil: {label:"Infantil",desc:"Administra videos y contenidos infantiles.",fields:[
      ["titulo","Título","text",true],["descripcion","Descripción","textarea"],["portada_url","URL de portada","url"],["video_url","URL de video","url"],["activo","Activo","checkbox"]
    ]},
    banners: {label:"Banners",desc:"Administra imágenes promocionales y sus enlaces.",fields:[
      ["titulo","Título","text"],["imagen_url","URL de imagen","url",true],["enlace","Enlace de destino","url"],["activo","Activo","checkbox"],["orden","Orden","number"]
    ]}
  };
  let currentTable = "canales";
  let records = [];
  let currentUser = null;
  const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
  function showMessage(target, text, kind="info") {
    const node = $(target); node.textContent = text; node.className = `admin-alert ${kind}`; node.hidden = !text;
  }
  function setLoggedIn(user) {
    currentUser = user;
    $("#loginScreen").hidden = true; $("#dashboard").hidden = false;
    $("#logoutButton").hidden = false; $("#adminUser").textContent = user.email || "Administrador";
  }
  function showLogin() {
    currentUser = null; $("#loginScreen").hidden = false; $("#dashboard").hidden = true;
    $("#logoutButton").hidden = true; $("#adminUser").textContent = "";
  }
  async function verifyAdmin(user) {
    const {data, error} = await db.from("profiles").select("rol").eq("id", user.id).maybeSingle();
    if (error) throw new Error(`No se pudo verificar el rol en profiles: ${error.message}`);
    if (!data || data.rol !== "admin") throw new Error("La cuenta inició sesión, pero no tiene rol admin en profiles. Verifica la asignación del rol en Supabase.");
    return true;
  }
  async function loadRecords() {
    const cfgTable = tables[currentTable];
    $("#tableTitle").textContent = cfgTable.label;
    $("#tableDescription").textContent = cfgTable.desc;
    $("#records").innerHTML = '<div class="admin-empty">Cargando registros…</div>';
    const {data,error} = await db.from(currentTable).select("*").order("created_at",{ascending:false});
    if (error) {
      $("#records").innerHTML = `<div class="admin-empty">No se pudieron cargar los registros: ${escapeHtml(error.message)}. Comprueba que la tabla y sus permisos RLS existan en Supabase.</div>`;
      return;
    }
    records = data || [];
    renderRecords();
  }
  function renderRecords() {
    const list = $("#records");
    if (!records.length) { list.innerHTML = '<div class="admin-empty">Todavía no hay registros. Pulsa «Nuevo registro» para crear el primero.</div>'; return; }
    list.innerHTML = records.map(row => {
      const title = row.nombre || row.titulo || "(sin título)";
      const detail = row.descripcion || row.resumen || row.slug || row.url_transmision || `ID: ${row.id}`;
      return `<article class="admin-record"><div class="record-info"><b>${escapeHtml(title)}</b><small>${escapeHtml(detail)}</small></div><div class="record-actions"><button class="edit-btn" data-edit="${escapeHtml(row.id)}">Editar</button><button class="delete-btn" data-delete="${escapeHtml(row.id)}">Eliminar</button></div></article>`;
    }).join("");
  }
  function openForm(row={}) {
    const config = tables[currentTable];
    const fields = config.fields.map(([key,label,type,required]) => {
      const value = row[key];
      if (type === "checkbox") return `<div class="admin-field"><label class="check-field"><input name="${key}" type="checkbox" ${value === true ? "checked" : (!row.id && ["activo","publicada","publicado"].includes(key) ? "checked" : "")}> ${label}</label></div>`;
      const full = type === "textarea" ? " full" : "";
      const input = type === "textarea"
        ? `<textarea name="${key}" ${required ? "required" : ""}>${escapeHtml(value)}</textarea>`
        : `<input name="${key}" type="${type}" value="${escapeHtml(value)}" ${required ? "required" : ""} ${type==="number" ? 'step="1"' : ""}>`;
      return `<div class="admin-field${full}"><label>${label}</label>${input}</div>`;
    }).join("");
    $("#formArea").innerHTML = `<div class="admin-form-wrap"><h3>${row.id ? "Editar registro" : "Crear registro"}</h3><form id="recordForm" class="admin-form">${fields}<div class="form-actions"><button class="admin-btn" type="submit">Guardar</button><button class="admin-btn secondary" type="button" id="cancelForm">Cancelar</button></div></form></div>`;
    $("#cancelForm").addEventListener("click",()=>$("#formArea").innerHTML="");
    $("#recordForm").addEventListener("submit", async event => {
      event.preventDefault();
      const form = event.currentTarget;
      const payload = {};
      for (const [key,,type] of config.fields) {
        const el = form.elements.namedItem(key);
        if (!el) continue;
        if (type === "checkbox") payload[key] = el.checked;
        else if (type === "number") payload[key] = el.value === "" ? null : Number(el.value);
        else payload[key] = el.value.trim() || null;
      }
      const saveButton = form.querySelector('button[type="submit"]');
      saveButton.disabled = true; saveButton.textContent = "Guardando…";
      const result = row.id
        ? await db.from(currentTable).update(payload).eq("id",row.id)
        : await db.from(currentTable).insert(payload);
      if (result.error) {
        showMessage("#globalMessage",`No se pudo guardar: ${result.error.message}`,"error");
        saveButton.disabled = false; saveButton.textContent = "Guardar";
      } else {
        $("#formArea").innerHTML = "";
        showMessage("#globalMessage","Registro guardado correctamente.","success");
        await loadRecords();
      }
    });
  }
  $("#loginForm").addEventListener("submit", async event => {
    event.preventDefault();
    if (!db) { showMessage("#loginMessage","No se pudo conectar con Supabase. Revisa config.js y las credenciales del proyecto.","error"); return; }
    const button = $("#loginButton"); button.disabled = true; button.textContent = "Verificando acceso…";
    try {
      const {data,error} = await db.auth.signInWithPassword({email:$("#email").value.trim(),password:$("#password").value});
      if (error) throw error;
      await verifyAdmin(data.user);
      setLoggedIn(data.user); showMessage("#globalMessage","Acceso verificado. Ya puedes administrar los contenidos.","success");
      await loadRecords();
    } catch (error) {
      if (db) await db.auth.signOut();
      showMessage("#loginMessage",error.message || "No se pudo iniciar sesión.","error");
    } finally { button.disabled = false; button.textContent = "Iniciar sesión"; }
  });
  $("#logoutButton").addEventListener("click",async()=>{if(db) await db.auth.signOut();showLogin();});
  $("#adminTabs").addEventListener("click",event=>{
    const tab = event.target.closest("[data-table]");
    if (!tab) return;
    currentTable = tab.dataset.table;
    document.querySelectorAll(".admin-tab").forEach(node=>node.classList.toggle("active",node===tab));
    $("#formArea").innerHTML = ""; showMessage("#globalMessage","");
    loadRecords();
  });
  $("#addButton").addEventListener("click",()=>openForm());
  $("#records").addEventListener("click",async event=>{
    const edit = event.target.closest("[data-edit]");
    const del = event.target.closest("[data-delete]");
    if (edit) { openForm(records.find(row=>String(row.id)===edit.dataset.edit) || {}); return; }
    if (del) {
      const row = records.find(item=>String(item.id)===del.dataset.delete);
      if (!row || !window.confirm(`¿Seguro que deseas eliminar «${row.nombre||row.titulo||"este registro"}»? Esta acción no se puede deshacer.`)) return;
      const {error} = await db.from(currentTable).delete().eq("id",row.id);
      if (error) showMessage("#globalMessage",`No se pudo eliminar: ${error.message}`,"error");
      else { showMessage("#globalMessage","Registro eliminado.","success"); await loadRecords(); }
    }
  });
  async function restoreSession() {
    if (!db) { showMessage("#loginMessage","Configura la URL y la clave pública de Supabase en config.js.","error"); return; }
    const {data,error} = await db.auth.getSession();
    if (error) { showMessage("#loginMessage",error.message,"error"); return; }
    if (!data.session) return;
    try { await verifyAdmin(data.session.user); setLoggedIn(data.session.user); await loadRecords(); }
    catch (err) { await db.auth.signOut(); showMessage("#loginMessage",err.message,"error"); }
  }
  restoreSession();
})();