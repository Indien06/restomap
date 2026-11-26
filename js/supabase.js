// Connexion à Supabase, utilisée par tous les autres fichiers JS du site

// Valeurs copiées depuis Supabase : Project Settings > API (clé publishable = clé publique)
const SUPABASE_URL = "https://jchxugnctppscyfxvinj.supabase.co";
const SUPABASE_KEY = "sb_publishable_YZqrdLJ7OPYllZ5-bzTkKw_hLLSesBZ";

// On crée le "client" : c'est lui qui envoie nos requêtes à la base
const client = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
