// Formulaire pour ajouter un avis sur un restaurant

// id du restaurant dont la fiche est ouverte (ex : "node/123456")
// la carte (code d'Avinash) le change quand on clique sur un marqueur
let restaurantSelectionne = null;

const formulaireAvis = document.querySelector("#formulaire-avis");
const messageAvis = document.querySelector("#message-avis");

formulaireAvis.addEventListener("submit", async (event) => {
    // empêche la page de se recharger
    event.preventDefault();

    const champNote = document.querySelector("#note");
    const champCommentaire = document.querySelector("#commentaire");

    // .value est toujours du texte : Number() le transforme en nombre
    const note = Number(champNote.value);
    const commentaire = champCommentaire.value.trim();

    const reussi = await ajouterAvis(restaurantSelectionne, note, commentaire);

    if (reussi) {
        messageAvis.textContent = "Merci, ton avis a été ajouté !";
        // on vide le formulaire
        champNote.value = "";
        champCommentaire.value = "";
    } else {
        messageAvis.textContent = "Erreur : ton avis n'a pas pu être envoyé.";
    }
});
