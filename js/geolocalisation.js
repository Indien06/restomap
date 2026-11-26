// Géolocalisation : trouver la position de l'utilisateur

// Demande la position au navigateur.
// quandTrouvee = fonction appelée avec (latitude, longitude) quand la position est connue
function obtenirPosition(quandTrouvee) {
    // certains navigateurs n'ont pas la géolocalisation
    if (!navigator.geolocation) {
        console.log("La géolocalisation n'est pas disponible dans ce navigateur");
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
        }
    );
}
