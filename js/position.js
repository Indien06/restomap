// Recentre la carte sur la position de l'utilisateur
// utilise obtenirPosition (geolocalisation.js) et la variable carte (carte.js)

const messagePosition = document.querySelector("#message-position");

obtenirPosition(
    // si la position est trouvée : on centre la carte dessus et on met un marqueur
    (latitude, longitude) => {
        carte.setView([latitude, longitude], 15);
        chargerRestaurants(latitude, longitude);
        L.marker([latitude, longitude]).addTo(carte).bindPopup("Tu es ici");
    },
    // si la position est refusée ou introuvable : la carte reste sur Chicoutimi
    (message) => {
        messagePosition.textContent = message;
    }
);
