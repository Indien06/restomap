const boutonQr = document.getElementById('ouvrir-qr');
const fondQr = document.getElementById('fond-qr');

boutonQr.addEventListener('click', () => {
    fondQr.classList.remove('cache');
});

