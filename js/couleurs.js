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
