// main.js - modulo ES, pronto per Netlify static hosting
const Globe = window.Globe;
const THREE = window.THREE;

const globeEl = document.getElementById('globe');
const globe = Globe({ animateIn: true })
  (globeEl)
  .globeImageUrl('//unpkg.com/three-globe/example/img/earth-night.jpg')
  .bumpImageUrl('//unpkg.com/three-globe/example/img/earth-topology.png')
  .backgroundColor('rgba(2,6,23,0)')
  .showAtmosphere(true)
  .atmosphereColor('#0b3a66')
  .atmosphereAltitude(0.25);

globe.pointOfView({ lat: 20, lng: 0, altitude: 2.2 }, 0);

async function loadGeoJSON(path){
  try{
    const res = await fetch(path);
    if(!res.ok) throw new Error('no file');
    const j = await res.json();
    return j.features || j;
  }catch(e){
    return [];
  }
}

const LAYERS = {
  conflicts: { url: 'data/conflicts.geojson', color: '#ff6b6b', size: 0.6, enabled: true, data: [] },
  bases: { url: 'data/bases.geojson', color: '#1e90ff', size: 0.9, enabled: true, data: [] },
  hotspots: { url: 'data/hotspots.geojson', color: '#ffd166', size: 0.8, enabled: true, data: [] }
};

async function init(){
  await Promise.all(Object.keys(LAYERS).map(async k=>{
    const f = await loadGeoJSON(LAYERS[k].url);
    LAYERS[k].data = f.map(feat=>{
      const c = feat.geometry && feat.geometry.coordinates ? feat.geometry.coordinates : [0,0];
      const props = feat.properties || {};
      const time = props.time ? new Date(props.time).getTime() : Date.now();
      return { lat: c[1], lng: c[0], name: props.name || props.title || 'n/a', time };
    });
  }));
  buildMarkers();
}

function buildMarkers(){
  const markers = [];
  Object.keys(LAYERS).forEach(key=>{
    const layer = LAYERS[key];
    if(!layer.enabled) return;
    const arr = layer.useFiltered && layer.filtered ? layer.filtered : layer.data;
    arr.forEach(d=>{
      markers.push({
        lat: d.lat, lng: d.lng, size: layer.size, color: layer.color, name: d.name, time: d.time, layer: key
      });
    });
  });

  globe.pointsData(markers)
    .pointAltitude('size')
    .pointColor('color')
    .pointRadius(0.4)
    .pointsTransitionDuration(300);
}

init();
