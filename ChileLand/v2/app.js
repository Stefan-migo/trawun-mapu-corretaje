const properties = [
  {
    id: 'villarrica', region: 'araucania', place: 'Villarrica · La Araucanía',
    area: 0.5, price: 48000000, boundary: '134,342 115,183 430,135 446,384',
    title: ['Parcela en Villarrica', 'Plot in Villarrica'],
    detail: ['Media hectárea con un sector despejado y vegetación nativa en uno de sus deslindes.', 'A half-hectare plot with an open area and native vegetation along one boundary.'],
    access: ['Camino de ripio', 'Gravel road'],
    terrain: ['Suave lomaje', 'Gentle slope']
  },
  {
    id: 'panguipulli', region: 'rios', place: 'Panguipulli · Los Ríos',
    area: 2.4, price: 92000000, boundary: '108,353 97,199 313,157 467,221 425,388',
    title: ['Terreno con vista al lago', 'Land with a lake view'],
    detail: ['Terreno en ladera con sectores de pradera, vegetación dispersa y vista abierta hacia el lago.', 'Hillside land with areas of meadow, scattered trees and an open view towards the lake.'],
    access: ['Camino rural', 'Rural road'],
    terrain: ['Ladera', 'Hillside']
  },
  {
    id: 'puerto-varas', region: 'lagos', place: 'Puerto Varas · Los Lagos',
    area: 12, price: 185000000, boundary: '73,359 107,186 398,139 511,199 473,425',
    title: ['Campo de praderas y bosque', 'Meadow and woodland property'],
    detail: ['Campo de doce hectáreas con praderas amplias y grupos de árboles maduros.', 'A twelve-hectare rural property with broad pastures and stands of mature trees.'],
    access: ['Camino de ripio', 'Gravel road'],
    terrain: ['Pradera ondulada', 'Rolling pasture']
  }
];

const search = document.getElementById('search');
const sort = document.getElementById('sort');
const reset = document.getElementById('reset');
const results = document.getElementById('results');
const resultCount = document.getElementById('result-count');
const empty = document.getElementById('empty');
const landing = document.getElementById('landing');
const listing = document.getElementById('listing');
const contactTopic = document.getElementById('contact-topic');
const cardTemplate = document.getElementById('card-template');
const listingTemplate = document.getElementById('listing-template');
const languageButtons = document.querySelectorAll('[data-lang]');
const translatedText = [...document.querySelectorAll('[data-en]')].map(node =>
  [node, node.textContent, node.dataset.en]
);
const translatedLabels = [...document.querySelectorAll('[data-en-label]')].map(node =>
  [node, node.getAttribute('aria-label'), node.dataset.enLabel]
);
const areaMatches = {
  small: area => area < 1,
  medium: area => area >= 1 && area <= 5,
  large: area => area > 5
};
const comparators = {
  asc: (a, b) => a.price - b.price,
  desc: (a, b) => b.price - a.price,
  area: (a, b) => b.area - a.area
};
const mediaCopy = {
  photo: [['Fotografía', 'Photo'], ['Imagen referencial · Propiedad ficticia', 'Illustrative image · Sample property']],
  plan: [['Plano de muestra', 'Sample plan'], ['Plano ilustrativo · Deslindes ficticios', 'Illustrative plan · Fictional boundaries']],
  satellite: [['Vista satelital', 'Satellite view'], ['Imagen aérea simulada con IA · Deslinde ficticio', 'AI-generated aerial image · Fictional boundary']]
};

let english = false;
let filters = { region: '', area: '', budget: '' };
let inquiry = null;
let selectedMedia = 'photo';

const t = (es, en) => english ? en : es;
const number = value => value.toLocaleString(t('es-CL', 'en-US'));
const price = value => t('$' + number(value) + ' CLP', 'CLP $' + number(value));
const area = value => value < 1 ? number(value * 10000) + ' m²' : number(value) + ' ha';
const detailHash = property => '#terreno-' + property.id;
const activeProperty = () => properties.find(property => detailHash(property) === location.hash);

function renderCatalogue() {
  const matches = properties.filter(property =>
    (!filters.region || property.region === filters.region) &&
    (!filters.area || areaMatches[filters.area](property.area)) &&
    (!filters.budget || property.price <= Number(filters.budget))
  );
  const compare = comparators[sort.value];
  if (compare) matches.sort(compare);

  results.replaceChildren(...matches.map(property => {
    const card = cardTemplate.content.cloneNode(true);
    card.querySelector('a').href = detailHash(property);
    card.querySelector('img').src = property.id + '.jpg';
    card.querySelector('.card-place').textContent = property.place;
    card.querySelector('h3').textContent = t(...property.title);
    card.querySelector('.card-size').textContent = area(property.area);
    card.querySelector('.card-price').textContent = price(property.price);
    card.querySelector('.card-more').textContent = t('Ver terreno →', 'View property →');
    return card;
  }));
  const count = matches.length;
  resultCount.textContent = count === 1
    ? t('1 propiedad de ejemplo', '1 sample property')
    : t(count + ' propiedades de ejemplo', count + ' sample properties');
  reset.hidden = !Object.values(filters).some(Boolean);
  empty.hidden = count > 0;
}

function renderListing(property) {
  const view = listingTemplate.content.cloneNode(true);
  view.querySelector('.back').textContent = t('← Volver a terrenos', '← Back to properties');
  view.querySelector('img').src = property.id + '.jpg';
  for (const button of view.querySelectorAll('[data-media]')) {
    button.textContent = t(...mediaCopy[button.dataset.media][0]);
  }
  view.querySelector('[data-view="plan"]').setAttribute('aria-label', t('Esquema ilustrativo de deslindes', 'Illustrative boundary diagram'));
  view.querySelector('[data-view="satellite"]').setAttribute('aria-label', t('Imagen aérea simulada con el perímetro del terreno', 'Simulated aerial image with the property boundary'));
  for (const outline of view.querySelectorAll('.parcel-boundary')) {
    outline.setAttribute('points', property.boundary);
  }
  view.querySelector('.listing-place').textContent = property.place;
  view.querySelector('h1').textContent = t(...property.title);
  view.querySelector('.listing-price').textContent = price(property.price);
  view.querySelector('.listing-description').textContent = t(...property.detail);
  view.querySelector('.ask').textContent = t('Consultar por este terreno', 'Ask about this property');
  view.querySelector('.visit').textContent = t('Coordinar visita virtual', 'Arrange a virtual visit');
  const facts = [
    [t('Superficie', 'Lot size'), area(property.area)],
    [t('Acceso', 'Access'), t(...property.access)],
    [t('Topografía', 'Terrain'), t(...property.terrain)],
    [t('Agua', 'Water'), t('Por confirmar', 'To be confirmed')],
    [t('Electricidad', 'Electricity'), t('Por confirmar', 'To be confirmed')],
    [t('Ubicación aproximada', 'Approximate location'), property.place]
  ];
  const details = view.querySelector('dl');
  for (const [label, value] of facts) {
    const row = document.createElement('div');
    const term = document.createElement('dt');
    const description = document.createElement('dd');
    term.textContent = label;
    description.textContent = value;
    row.append(term, description);
    details.append(row);
  }
  listing.replaceChildren(view);
  renderMedia();
}

function renderMedia() {
  for (const view of listing.querySelectorAll('[data-view]')) {
    view.toggleAttribute('hidden', view.dataset.view !== selectedMedia);
  }
  listing.querySelector('figcaption').textContent = t(...mediaCopy[selectedMedia][1]);
  for (const button of listing.querySelectorAll('[data-media]')) {
    button.setAttribute('aria-pressed', String(button.dataset.media === selectedMedia));
  }
}

function renderContact() {
  const subject = inquiry?.kind === 'visit'
    ? t('Visita virtual', 'Virtual visit')
    : t('Consulta por un terreno', 'Property inquiry');
  contactTopic.textContent = inquiry ? subject + ' · ' + t(...inquiry.property.title) : '';
}

function showView({ move = false } = {}) {
  const property = activeProperty();
  if (move) selectedMedia = 'photo';
  landing.hidden = Boolean(property);
  listing.hidden = !property;
  if (property) renderListing(property);
  if (location.hash !== '#contacto') inquiry = null;
  renderContact();
  document.title = property
    ? t(...property.title) + ' · ChileLand'
    : t('ChileLand · Terrenos en el sur de Chile', 'ChileLand · Land in Southern Chile');

  if (move && property) {
    window.scrollTo(0, 0);
    document.getElementById('listing-title').focus({ preventScroll: true });
  } else if (move) {
    document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }
}

search.addEventListener('submit', event => {
  event.preventDefault();
  filters = Object.fromEntries(new FormData(search));
  renderCatalogue();
  if (location.hash !== '#terrenos') location.hash = '#terrenos';
  document.getElementById('catalogue-title').focus();
});
sort.addEventListener('change', renderCatalogue);
reset.addEventListener('click', () => {
  search.reset();
  filters = Object.fromEntries(new FormData(search));
  renderCatalogue();
  document.getElementById('catalogue-title').focus();
});
listing.addEventListener('click', event => {
  const media = event.target.closest('[data-media]');
  if (media) {
    selectedMedia = media.dataset.media;
    renderMedia();
  }
  const action = event.target.closest('[data-kind]');
  if (action) inquiry = { kind: action.dataset.kind, property: activeProperty() };
});
document.querySelector('nav a[href="#contacto"]').addEventListener('click', () => {
  inquiry = null;
  renderContact();
});
for (const button of languageButtons) {
  button.addEventListener('click', () => {
    english = button.dataset.lang === 'en';
    document.documentElement.lang = button.dataset.lang;
    for (const [node, es, en] of translatedText) node.textContent = t(es, en);
    for (const [node, es, en] of translatedLabels) node.setAttribute('aria-label', t(es, en));
    for (const option of languageButtons) {
      option.setAttribute('aria-pressed', String(option === button));
    }
    renderCatalogue();
    showView();
  });
}
window.addEventListener('hashchange', () => showView({ move: true }));
renderCatalogue();
showView({ move: Boolean(location.hash) });
