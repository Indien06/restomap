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
