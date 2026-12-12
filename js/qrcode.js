// Fenêtre du QR code pour ouvrir le site sur téléphone (icône dans l'en-tête)

const boutonQr = document.getElementById('ouvrir-qr');
const fondQr = document.getElementById('fond-qr');
const fermerQr = document.getElementById('fermer-qr');

boutonQr.addEventListener('click', () => {
    fondQr.classList.remove('cache');
});

// fermeture utilisée par le bouton, le clic sur le fond et la touche Échap
function fermerFond() {
    fondQr.classList.add('cache');
}

fermerQr.addEventListener('click', fermerFond);

fondQr.addEventListener('click', event => {
    // on ne ferme que si on clique sur le fond sombre, pas dans la fenêtre
    if (event.target === fondQr) {
        fermerFond();
    }
});

document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
        fermerFond();
    }
});