// Carte Leaflet de RestoMap

// Position par défaut : Chicoutimi, zoom 14 (Dane la recentre sur la vraie position)
// Variable globale : les autres fichiers peuvent faire carte.setView(...)
const carte = L.map("map").setView([48.428, -71.068], 14);

// Fond de carte OpenStreetMap
// {z} = zoom, {x} et {y} = position de la tuile : Leaflet les remplace tout seul
L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
}).addTo(carte);