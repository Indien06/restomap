// Formulaire pour ajouter un avis sur un restaurant

// id du restaurant dont la fiche est ouverte (ex : "node/123456")
// la carte (code d'Avinash) le change quand on clique sur un marqueur
let restaurantSelectionne = null;

const formulaireAvis = document.querySelector("#formulaire-avis");
const messageAvis = document.querySelector("#message-avis");

// Vérifie les valeurs du formulaire
// renvoie un message d'erreur, ou "" si tout est correct
function verifierAvis(note, commentaire) {
    if (restaurantSelectionne === null) {
        return "Choisis d'abord un restaurant sur la carte.";
    }
    if (note < 1 || note > 5) {
        return "Choisis une note entre 1 et 5.";
    }
    if (commentaire.length > 300) {
        return "Ton commentaire est trop long (300 caractères maximum).";
    }
    return "";
}

// Affiche la note moyenne du restaurant sélectionné
async function afficherMoyenne() {
    const zoneMoyenne = document.querySelector("#moyenne-resto");
    const listeAvis = await chargerAvis(restaurantSelectionne);
    const moyenne = calculerMoyenne(listeAvis);

    if (moyenne === null) {
        zoneMoyenne.textContent = "Pas encore noté";
    } else {
        zoneMoyenne.textContent = "Note moyenne : " + moyenne + " / 5 (" + listeAvis.length + " avis)";
    }
    // la couleur du texte suit le code couleur des marqueurs
    zoneMoyenne.style.color = couleurSelonMoyenne(moyenne);
}

// Affiche la liste des avis du restaurant sélectionné (du plus récent au plus ancien)
async function afficherListeAvis() {
    const avis = await chargerAvis(restaurantSelectionne);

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
}

formulaireAvis.addEventListener("submit", async (event) => {
    // empêche la page de se recharger
    event.preventDefault();

    const champNote = document.querySelector("#note");
    const champCommentaire = document.querySelector("#commentaire");

    // .value est toujours du texte : Number() le transforme en nombre
    const note = Number(champNote.value);
    const commentaire = champCommentaire.value.trim();

    // 1. on vérifie avant d'envoyer
    const erreur = verifierAvis(note, commentaire);
    if (erreur !== "") {
        messageAvis.textContent = erreur;
        return;
    }

    // 2. on envoie à Supabase
    const reussi = await ajouterAvis(restaurantSelectionne, note, commentaire);

    if (reussi) {
        messageAvis.textContent = "Merci, ton avis a été ajouté !";
        // on vide le formulaire
        champNote.value = "";
        champCommentaire.value = "";
        // 3. on met à jour la moyenne tout de suite
        afficherMoyenne();
        // 4. le rond du restaurant change de couleur si sa moyenne a changé
        colorerMarqueurs();
        // 5. le nouvel avis apparaît tout de suite dans la liste
        afficherListeAvis();
    } else {
        messageAvis.textContent = "Erreur : ton avis n'a pas pu être envoyé.";
    }
});
