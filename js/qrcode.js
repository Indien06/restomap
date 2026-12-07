const boutonQr = document.getElementById('ouvrir-qr');
const fondQr = document.getElementById('fond-qr');
const fermerQr = document.getElementById('fermer-qr');

boutonQr.addEventListener('click', () => {
    fondQr.classList.remove('cache');
});

function fermerFond() {
    fondQr.classList.add('cache');
}

fermerQr.addEventListener('click', fermerFond);

fondQr.addEventListener('click', event => {
    if (event.target === fondQr) {
        fermerFond();
    }
});

document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
        fermerFond();
    }
});