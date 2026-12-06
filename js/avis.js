// Lecture des avis d'un restaurant dans Supabase

// Récupère tous les avis d'un restaurant, du plus récent au plus ancien
// restaurantId = l'id du restaurant dans OpenStreetMap (ex : "node/123456")
async function chargerAvis(restaurantId) {
    const { data, error } = await client
        .from("avis")
        .select("*")
        .eq("restaurant_id", restaurantId)
        .order("created_at", { ascending: false });

    // si Supabase refuse la requête, on renvoie un tableau vide
    if (error) {
        console.log("Erreur chargement des avis :", error.message);
        return [];
    }
    return data;
}

// Calcule la note moyenne d'une liste d'avis
// renvoie null si le restaurant n'a pas encore d'avis (marqueur gris)
function calculerMoyenne(listeAvis) {
    if (listeAvis.length === 0) {
        return null;
    }

    let total = 0;
    for (let avis of listeAvis) {
        total = total + avis.note;
    }

    const moyenne = total / listeAvis.length;
    return Math.round(moyenne * 10) / 10; // arrondi à 1 chiffre après la virgule
}

// Ajoute un avis dans la table avis
// renvoie true si l'avis est bien enregistré, false sinon
async function ajouterAvis(restaurantId, note, commentaire) {
    const { error } = await client
        .from("avis")
        .insert([{ restaurant_id: restaurantId, note: note, commentaire: commentaire }]);

    if (error) {
        console.log("Erreur ajout de l'avis :", error.message);
        return false;
    }
    return true;
}

// Récupère la note de tous les avis, pour tous les restaurants
// une seule requête au lieu d'une par restaurant (sert à colorer les marqueurs)
async function chargerTousLesAvis() {
    const { data, error } = await client
        .from("avis")
        .select("restaurant_id, note");

    if (error) {
        console.log("Erreur chargement de tous les avis :", error.message);
        return [];
    }
    return data;
}
