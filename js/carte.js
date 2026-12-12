// Carte Leaflet de RestoMap
const marqueurs = {};
let marqueurSelectionne = null;
const nomRestos = {};
const SERVEURS_OVERPASS = [
    
    "https://maps.vk.com/osm/tools/overpass/api/interpreter",
    "https://overpass-api.de/api/interpreter"
    
];
// Position par défaut : Chicoutimi, zoom 14 (Dane la recentre sur la vraie position)
// Variable globale : les autres fichiers peuvent faire carte.setView(...)
const carte = L.map("map").setView([48.428, -71.068], 14);

// Fond de carte OpenStreetMap
// {z} = zoom, {x} et {y} = position de la tuile : Leaflet les remplace tout seul
L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
}).addTo(carte);

function afficherRestos(elements) {
    for (const element of elements) {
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

        nomRestos[id] = nom;
        marqueur.bindTooltip(nom,{
            className: "bulle-resto",
            direction: "top"
        });

        marqueur.on("click", async () => {
            if (marqueurSelectionne !== null) {
                marqueurSelectionne.setRadius(8);
                marqueurSelectionne.setStyle({
                    weight: 1
                });
            }
            marqueur.bringToFront();
            marqueur.setRadius(12);
            marqueur.setStyle({
                weight: 3
            });
            marqueurSelectionne = marqueur;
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
            if (window.matchMedia("(max-width: 760px)").matches) {
                document.getElementById("fiche-resto").scrollIntoView({ behavior: "smooth" });
            }

            document.getElementById("message-avis").textContent = "";
            document.getElementById("moyenne-resto").textContent = "Chargement...";
            afficherMoyenne();

            afficherListeAvis();
        });

        marqueurs[id] = marqueur;
    }
}

async function recupererRestaurants(lat,lon) {
    const requete = '[out:json];(nwr[amenity=restaurant](around:1500,' + lat + ',' + lon + ');nwr[amenity=fast_food](around:1500,' + lat + ',' + lon + '););out center;';
    
    for (const serveur of SERVEURS_OVERPASS) {
        try {
            const response = await fetch(serveur + "?data=" + encodeURIComponent(requete));
            if (!response.ok) {
                console.log("Réponse non OK du serveur " + serveur);
                continue;
            }else{
                const restos = await response.json();
                // on ne sauvegarde que si la liste contient au moins un resto
                // (Overpass surchargé peut répondre OK avec une liste vide)
                if (restos.elements.length > 0) {
                    localStorage.setItem("restos", JSON.stringify(restos.elements));
                }
                return restos.elements;
            }
        } catch (error) {
            console.error("Erreur avec le serveur " + serveur + " :", error);
        }
    }

    const localRestos = localStorage.getItem("restos");

    if (localRestos == null) {
        return null;
    }else{
        console.log("Overpass indisponible, on utilise la liste sauvegardée");
        return JSON.parse(localRestos);
    }
}

async function chargerRestaurants(lat,lon) {

    document.getElementById("message-chargement").textContent = "Chargement des restaurants...";

    const data = await recupererRestaurants(lat,lon);

    if (data === null) {
        document.getElementById("message-chargement").textContent = "Impossible de charger les restaurants, rafraichir la page. Si le problème persiste, réessaie plus tard";
        return;
    }

    afficherRestos(data);

    if (data.length === 0) {
        document.getElementById("message-chargement").textContent = "Aucun restaurant trouvé à proximité";
    } else {
        document.getElementById("message-chargement").textContent = "Clique sur un rond pour voir un resto et/ou donner ton avis";
    }
}

document.getElementById("fermer-fiche").addEventListener("click", () => {
    document.getElementById("fiche-resto").classList.add("cache");
    if (marqueurSelectionne !== null) {
        marqueurSelectionne.setRadius(8);
        marqueurSelectionne.setStyle({
            weight: 1
        });
    }
    marqueurSelectionne = null;
});

function mettreAJourBulleNote(id, moyenne) {
    const nom = nomRestos[id];

    let texte;
    if (moyenne === null) {
        texte = nom + " - Pas encore noté";
    } else {
        texte = nom + " - " + moyenne + "/5";
    }

    marqueurs[id].setTooltipContent(texte);
}
