// Géolocalisation : trouver la position de l'utilisateur

// Demande la position au navigateur.
// quandTrouvee = fonction appelée avec (latitude, longitude) quand la position est connue
// quandErreur  = fonction appelée avec un message quand on n'a pas la position
function obtenirPosition(quandTrouvee, quandErreur) {
    // certains navigateurs n'ont pas la géolocalisation
    if (!navigator.geolocation) {
        quandErreur("Ton navigateur ne permet pas la géolocalisation.");
        return;
    }

    // getCurrentPosition est asynchrone : elle appelle une des 2 fonctions plus tard
    navigator.geolocation.getCurrentPosition(
        (position) => {
            // 1re fonction : la position est trouvée
            const latitude = position.coords.latitude;
            const longitude = position.coords.longitude;
            quandTrouvee(latitude, longitude);
        },
        (erreur) => {
            // 2e fonction : position refusée ou introuvable
            console.log("Erreur de géolocalisation :", erreur.message);

            // erreur.code vaut 1 quand l'utilisateur a cliqué sur « Bloquer »
            if (erreur.code === 1) {
                quandErreur("Tu as refusé la géolocalisation. Autorise-la pour voir les restaurants autour de toi.");
            } else {
                quandErreur("Impossible de trouver ta position pour le moment.");
            }
        }
    );
}
