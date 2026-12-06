// Recentre la carte sur la position de l'utilisateur
// utilise obtenirPosition (geolocalisation.js) et la variable carte (carte.js)

const messagePosition = document.querySelector("#message-position");

obtenirPosition(
    // si la position est trouvée : on centre la carte dessus et on met un marqueur
    async (latitude, longitude) => {
        carte.setView([latitude, longitude], 15);
        // le marqueur s'affiche tout de suite, sans attendre les restos
        L.marker([latitude, longitude]).addTo(carte).bindPopup("Tu es ici");
        // on attend que les restos soient sur la carte avant de les colorer
        await chargerRestaurants(latitude, longitude);
        colorerMarqueurs();
    },
    // si la position est refusée ou introuvable : la carte reste sur Chicoutimi
    // et on affiche quand même les restos autour de Chicoutimi
    async (message) => {
        messagePosition.textContent = message;
        await chargerRestaurants(48.428, -71.068);
        colorerMarqueurs();
    }
);
