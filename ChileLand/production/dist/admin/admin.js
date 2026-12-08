const cms = window.ChileLandCMS;
const byId = id => document.getElementById(id);
const editor = byId('property');
const landingForm = byId('landing-form');
const regions = { araucania: 'La Araucanía', rios: 'Los Ríos', lagos: 'Los Lagos' };
const statuses = { available: 'Disponible', reserved: 'Reservado', sold: 'Vendido' };
const propertyFields = [
  ['titleEs', 'Título en español'], ['titleEn', 'Título en inglés'],
  ['descriptionEs', 'Descripción en español', 'textarea'], ['descriptionEn', 'Descripción en inglés', 'textarea'],
  ['region', 'Región', regions], ['commune', 'Comuna o sector'],
  ['area', 'Superficie (ha)', 'number'], ['price', 'Precio (CLP)', 'number'],
  ['accessEs', 'Acceso en español'], ['accessEn', 'Acceso en inglés'],
  ['terrainEs', 'Topografía en español'], ['terrainEn', 'Topografía en inglés'],
  ['waterEs', 'Agua en español'], ['waterEn', 'Agua en inglés'],
  ['powerEs', 'Electricidad en español'], ['powerEn', 'Electricidad en inglés'],
  ['availability', 'Disponibilidad', statuses], ['video', 'Enlace de video (HTTPS)', 'url'],
  ['featured', 'Destacar en el catálogo', 'checkbox']
];
const landingFields = [
  ['heroEs', 'Titular principal en español'], ['heroEn', 'Titular principal en inglés'],
  ['introEs', 'Bajada principal en español', 'textarea'], ['introEn', 'Bajada principal en inglés', 'textarea'],
  ['processEs', 'Introducción de «Cómo comprar» en español', 'textarea'], ['processEn', 'Introducción de «Cómo comprar» en inglés', 'textarea'],
  ['contactEs', 'Texto de contacto en español', 'textarea'], ['contactEn', 'Texto de contacto en inglés', 'textarea'],
  ['email', 'Correo de contacto', 'email']
];
const imageTypes = ['image/jpeg', 'image/png', 'image/webp'];
let state;
let currentId;
let gallery = [];
let attachments = {};
let busy = false;

function make(tag, text) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  return node;
}

function addFields(container, fields) {
  for (const [name, caption, type] of fields) {
    const label = make('label', caption);
    let input;
    if (typeof type === 'object') {
      input = make('select');
      for (const [value, text] of Object.entries(type)) input.add(new Option(text, value));
    } else if (type === 'textarea') input = make('textarea');
    else {
      input = make('input');
      input.type = type || 'text';
      if (type === 'checkbox') label.className = 'check';
      if (type === 'number') {
        input.min = name === 'area' ? '0.0001' : '1';
        input.step = name === 'area' ? 'any' : '1';
      }
    }
    input.name = name;
    label.append(input);
    container.append(label);
  }
}

function fill(form, fields, data) {
  for (const [name, , type] of fields) {
    const input = form.elements.namedItem(name);
    if (type === 'checkbox') input.checked = Boolean(data[name]);
    else input.value = data[name] ?? (typeof type === 'object' ? Object.keys(type)[0] : '');
  }
}

function read(form, fields) {
  return Object.fromEntries(fields.map(([name, , type]) => {
    const input = form.elements.namedItem(name);
    return [name, type === 'checkbox' ? input.checked : input.value.trim()];
  }));
}

function action(text, callback) {
  const button = make('button', text);
  button.type = 'button';
  button.addEventListener('click', callback);
  return button;
}

async function run(work) {
  if (busy) return;
  busy = true;
  document.querySelector('main').inert = true;
  try {
    await work();
  } catch (error) {
    byId('notice').textContent = error.message || 'No se pudo guardar el cambio.';
  } finally {
    busy = false;
    document.querySelector('main').inert = false;
  }
}

function renderRecords() {
  const root = byId('records');
  root.replaceChildren();
  if (!state.properties.length) root.append(make('p', 'Todavía no hay terrenos cargados desde el panel.'));
  for (const record of state.properties) {
    const row = make('article');
    row.className = 'record';
    const heading = make('div');
    heading.append(make('h3', record.draft.titleEs || 'Terreno sin título'));
    heading.append(make('p', record.published
      ? 'Publicado · ' + statuses[record.published.availability] + (record.changed ? ' · Cambios en borrador' : '')
      : 'Borrador'));
    const controls = make('div');
    controls.className = 'actions';
    const preview = make('a', 'Vista previa ↗');
    preview.href = '../index.html#preview-' + record.id;
    preview.target = '_blank';
    preview.rel = 'noopener';
    controls.append(action('Editar', () => openEditor(record)), preview);
    if (record.published) controls.append(action('Retirar de la web', () => run(async () => {
      const latest = await cms.load();
      const stored = latest.properties.find(item => item.id === record.id);
      stored.published = null;
      await cms.save(latest);
      state = latest;
      renderRecords();
      byId('notice').textContent = 'Ficha retirada del catálogo.';
    })));
    row.append(heading, controls);
    root.append(row);
  }
}

async function renderGallery() {
  const list = byId('gallery-items');
  const rows = await Promise.all(gallery.map(async (key, index) => {
    const row = make('div');
    row.className = 'gallery-item';
    const img = make('img');
    img.src = await cms.mediaUrl(key);
    img.alt = '';
    const up = action('Subir', () => moveImage(index, index - 1));
    const down = action('Bajar', () => moveImage(index, index + 1));
    up.disabled = index === 0;
    down.disabled = index === gallery.length - 1;
    row.append(img, make('span', index === 0 ? 'Portada' : 'Foto ' + (index + 1)), up, down,
      action('Quitar', () => { gallery.splice(index, 1); void renderGallery(); }));
    return row;
  }));
  list.replaceChildren(...rows);
}

function moveImage(from, to) {
  [gallery[from], gallery[to]] = [gallery[to], gallery[from]];
  void renderGallery();
}

function mediaField(container, name, label, types, map) {
  const wrapper = make('div');
  const control = make('label', label);
  const input = make('input');
  input.type = 'file';
  input.accept = types.join(',');
  control.append(input);
  const status = make('span');
  const update = () => { status.textContent = map()[name] ? 'Archivo cargado' : 'Sin archivo'; };
  input.addEventListener('change', () => run(async () => {
    if (input.files.length) map()[name] = await upload(input.files[0], types);
    input.value = '';
    update();
  }));
  wrapper.append(control, status, action('Quitar archivo', () => {
    delete map()[name];
    input.value = '';
    update();
  }));
  container.append(wrapper);
  return update;
}

async function upload(file, types) {
  if (!types.includes(file.type)) throw new Error('Elegí un archivo en un formato admitido.');
  if (file.size > 12 * 1024 * 1024) throw new Error('Cada archivo puede pesar hasta 12 MB en esta demostración.');
  const key = await cms.upload(file);
  return file.type === 'application/pdf' ? { key, type: file.type } : key;
}

function openEditor(record) {
  currentId = record?.id ?? crypto.randomUUID();
  const data = record?.draft ?? {};
  gallery = [...(data.gallery ?? [])];
  attachments = { ...data.attachments };
  editor.reset();
  fill(editor, propertyFields, data);
  planStatus();
  aerialStatus();
  void renderGallery();
  byId('editor-title').textContent = record ? 'Editar terreno' : 'Nuevo terreno';
  editor.hidden = false;
  editor.scrollIntoView({ block: 'start' });
}

addFields(byId('property-fields'), propertyFields);
addFields(byId('landing-fields'), landingFields);
const planStatus = mediaField(byId('property-media'), 'plan', 'Plano (imagen o PDF)', [...imageTypes, 'application/pdf'], () => attachments);
const aerialStatus = mediaField(byId('property-media'), 'aerial', 'Vista aérea con deslinde (imagen)', imageTypes, () => attachments);
let landingMedia = {};
const heroStatus = mediaField(byId('landing-media'), 'hero', 'Fotografía de portada', imageTypes, () => landingMedia);
byId('new').addEventListener('click', () => openEditor());
byId('cancel').addEventListener('click', () => { editor.hidden = true; });
byId('gallery').addEventListener('change', event => run(async () => {
  for (const file of event.target.files) gallery.push(await upload(file, imageTypes));
  event.target.value = '';
  await renderGallery();
}));

editor.addEventListener('submit', event => {
  event.preventDefault();
  void run(async () => {
    const draft = { ...read(editor, propertyFields), gallery: [...gallery], attachments: { ...attachments } };
    const publish = event.submitter?.value === 'publish';
    if (publish && (!draft.titleEs || !draft.titleEn || !draft.descriptionEs || !draft.descriptionEn ||
      !draft.commune || Number(draft.area) <= 0 || Number(draft.price) <= 0 || !gallery.length)) {
      throw new Error('Para publicar, completá el título y la descripción en ambos idiomas, la comuna, la superficie, el precio y una foto.');
    }
    if (draft.video && new URL(draft.video).protocol !== 'https:') throw new Error('El enlace de video debe usar HTTPS.');
    const latest = await cms.load();
    const old = latest.properties.find(item => item.id === currentId);
    const record = { id: currentId, draft, published: publish ? draft : (old?.published ?? null), changed: !publish };
    latest.properties = [...latest.properties.filter(item => item.id !== record.id), record];
    await cms.save(latest);
    state = latest;
    renderRecords();
    editor.hidden = true;
    byId('notice').textContent = publish ? 'Ficha publicada en este navegador.' : 'Borrador guardado. Podés abrirlo con Vista previa.';
  });
});

landingForm.addEventListener('submit', event => {
  event.preventDefault();
  void run(async () => {
    const latest = await cms.load();
    latest.landing = { ...read(landingForm, landingFields), media: { ...landingMedia } };
    latest.hideSamples = landingForm.elements.namedItem('hideSamples').checked;
    await cms.save(latest);
    state = latest;
    byId('notice').textContent = 'Cambios de la landing guardados.';
  });
});

function route() {
  const landing = location.hash === '#landing';
  byId('inventory').hidden = landing;
  byId('page-editor').hidden = !landing;
  for (const link of document.querySelectorAll('.admin-nav a')) {
    if (link.hash === (landing ? '#landing' : '#terrenos')) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
}

window.addEventListener('hashchange', route);
void run(async () => {
  state = await cms.load();
  fill(landingForm, landingFields, state.landing);
  landingMedia = { ...state.landing.media };
  landingForm.elements.namedItem('hideSamples').checked = state.hideSamples;
  heroStatus();
  renderRecords();
  route();
});
