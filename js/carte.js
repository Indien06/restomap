// Carte Leaflet de RestoMap
const marqueurs = {};
const SERVEUR_OVERPASS = "https://overpass-api.de/api/interpreter";
// Position par défaut : Chicoutimi, zoom 14 (Dane la recentre sur la vraie position)
// Variable globale : les autres fichiers peuvent faire carte.setView(...)
const carte = L.map("map").setView([48.428, -71.068], 14);

// Fond de carte OpenStreetMap
// {z} = zoom, {x} et {y} = position de la tuile : Leaflet les remplace tout seul
L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
}).addTo(carte);

async function chargerRestaurants(lat,lon) {
    try {
        const response = await fetch(SERVEUR_OVERPASS + "?data=" + encodeURIComponent("[out:json];(nwr[amenity=restaurant](around:1750," + lat + "," + lon + ");nwr[amenity=fast_food](around:1750," + lat + "," + lon + "););out center;"));
        const data = await response.json();

        for (const element of data.elements) {
            const id = element.type + "/" + element.id;

            let latResto;
            let lonResto;
            if (element.type === "node") {
                latResto = element.lat;
                lonResto = element.lon;
            } else {
                latResto = element.center.lat;
                lonResto = element.center.lon;
            }
             
            const nom = element.tags.name || "Restaurant sans nom";

            const marqueur = L.circleMarker([latResto, lonResto],{
                color: "black",
                weight: 1,
                fillColor: "gray", 
                fillOpacity: 1, 
                radius: 8
            }).addTo(carte);

            marqueur.on("click", async () => {
                restaurantSelectionne = id;
                document.getElementById("nom-resto").textContent = nom;

                const numero = element.tags["addr:housenumber"];
                const rue = element.tags["addr:street"];
                const ville = element.tags["addr:city"];
                
                let adresse = "Adresse non disponible";
                if (rue){
                    adresse = rue;
                    if (numero){
                        adresse = numero + " " + adresse;
                    }
                    if (ville) {
                        adresse = adresse + ", " + ville;
                    }   
                }
                document.getElementById("adresse-resto").textContent = adresse;

                document.getElementById("fiche-resto").classList.remove("cache");
                document.getElementById("message-avis").textContent = "";

                document.getElementById("moyenne-resto").textContent = "Chargement...";
                afficherMoyenne();

                const avis = await chargerAvis(id);

                const liste = document.getElementById("avis-liste");
                liste.textContent = "";

                if (avis.length === 0) {
                    const li = document.createElement("li");
                    li.textContent = "Aucun avis pour l'instant";
                    liste.appendChild(li);
                }else{
                    avis.forEach(unAvis => {
                        const li = document.createElement("li");
                        let texte = unAvis.note + "/5";
                        if (unAvis.commentaire) {
                            texte += " - " + unAvis.commentaire;
                        }
                        li.textContent = texte;
                        liste.appendChild(li);
                    });
                }
            });

            marqueurs[id] = marqueur;
        }
    }
    catch (error) {
        console.error("Erreur lors du chargement des restaurants :", error);
    }

    document.getElementById("fermer-fiche").addEventListener("click", () => {
        document.getElementById("fiche-resto").classList.add("cache");
    });
}
