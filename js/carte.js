// Carte Leaflet de RestoMap
// rond Leaflet de chaque resto, rangé par id OpenStreetMap (ex : "node/123456")
// utilisé aussi par couleurs.js pour colorer les ronds
const marqueurs = {};
// rond actuellement sélectionné, pour pouvoir le remettre à sa taille normale
let marqueurSelectionne = null;
// nom de chaque resto, gardé pour la bulle au survol
const nomRestos = {};
// serveurs Overpass essayés dans l'ordre : si l'un ne répond pas, on passe au suivant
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

// Crée un rond gris par resto, avec sa bulle au survol et sa fiche au clic
// elements = liste des restos renvoyée par Overpass (ou par la sauvegarde)
function afficherRestos(elements) {
    for (const element of elements) {
        const id = element.type + "/" + element.id;

        // un point (node) a lat/lon directement, un bâtiment (way) a un centre grâce à "out center"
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

        // clic sur un rond : on l'agrandit et on remplit la fiche
        marqueur.on("click", async () => {
            // l'ancien rond sélectionné reprend sa taille normale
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
            
            // l'adresse n'est affichée que si la rue est connue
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
            // sur téléphone, la fiche est sous la carte : on descend jusqu'à elle
            if (window.matchMedia("(max-width: 760px)").matches) {
                document.getElementById("fiche-resto").scrollIntoView({ behavior: "smooth" });
            }

            document.getElementById("message-avis").textContent = "";
            document.getElementById("moyenne-resto").textContent = "Chargement...";
            // note moyenne et liste des avis : fonctions de formulaire.js, basées sur restaurantSelectionne
            afficherMoyenne();

            afficherListeAvis();
        });

        marqueurs[id] = marqueur;
    }
}

// Récupère la liste des restos autour de (lat, lon)
// essaie chaque serveur Overpass, puis la liste sauvegardée ; renvoie null si rien ne marche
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

    // aucun serveur n'a répondu : on utilise la dernière liste sauvegardée
    const localRestos = localStorage.getItem("restos");

    if (localRestos == null) {
        return null;
    }else{
        console.log("Overpass indisponible, on utilise la liste sauvegardée");
        return JSON.parse(localRestos);
    }
}

// Charge les restos autour de (lat, lon) et les affiche, avec un message pour l'utilisateur
// appelée par position.js, qui attend la fin pour colorer les ronds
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

// Bouton Fermer de la fiche : un seul écouteur, ajouté au chargement de la page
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

// Met à jour la bulle d'un resto avec sa note moyenne
// appelée par colorerMarqueurs (couleurs.js) une fois les avis chargés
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
