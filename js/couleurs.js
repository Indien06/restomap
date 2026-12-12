// Couleur d'un marqueur selon la note moyenne du restaurant

// moyenne = nombre renvoyé par calculerMoyenne (ou null si pas d'avis)
function couleurSelonMoyenne(moyenne) {
    if (moyenne === null) {
        return "gray";     // pas encore noté
    } else if (moyenne >= 4) {
        return "green";    // 4 ou plus
    } else if (moyenne >= 2) {
        return "orange";   // de 2 à moins de 4
    } else {
        return "red";      // moins de 2
    }
}

// Colore chaque marqueur de la carte selon la note moyenne de son restaurant
// utilise chargerTousLesAvis et calculerMoyenne (avis.js) et l'objet marqueurs (carte.js)
async function colorerMarqueurs() {
    const tousLesAvis = await chargerTousLesAvis();

    for (const id in marqueurs) {
        // on garde seulement les avis de ce restaurant
        const avisDuResto = [];
        for (const unAvis of tousLesAvis) {
            if (unAvis.restaurant_id === id) {
                avisDuResto.push(unAvis);
            }
        }

        const moyenne = calculerMoyenne(avisDuResto);
        marqueurs[id].setStyle({ fillColor: couleurSelonMoyenne(moyenne) });
        mettreAJourBulleNote(id, moyenne);
    }
}
