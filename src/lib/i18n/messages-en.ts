/**
 * Dictionnaire anglais de l'application : clé = texte français exact (tel qu'écrit
 * dans `t("…")`), valeur = traduction. Les paramètres `{nom}` doivent être
 * conservés. `messages-en.test.ts` vérifie qu'aucun `t("…")` n'est oublié.
 */
export const EN: Record<string, string> = {
  // ───────── Messages du serveur et du moteur (affichés tels quels) ─────────
  "Connexion requise.": "Sign-in required.",
  "Impossible d'enregistrer les favoris.": "Couldn't save your favourites.",
  "Trop de demandes. Réessaie dans une minute.":
    "Too many requests. Try again in a minute.",
  "Identifiant invalide.": "Invalid ID.",
  "Menu introuvable.": "Meal plan not found.",
  "Liste introuvable.": "List not found.",
  "Impossible d'enregistrer les préférences.":
    "Couldn't save your preferences.",
  "Repas introuvable.": "Meal not found.",
  "Les paiements ne sont pas encore activés sur ce site.":
    "Payments aren't enabled on this site yet.",
  "Configuration incomplète : l'abonnement ne pourrait pas être activé.":
    "Incomplete configuration: the subscription couldn't be activated.",
  "Connecte-toi pour passer Premium.": "Sign in to go Premium.",
  "Offre non configurée.": "Plan not configured.",
  "Aucun abonnement trouvé.": "No subscription found.",
  "Session de paiement invalide.": "Invalid payment session.",
  "Abonnement invalide.": "Invalid subscription.",
  "Corps de requête JSON invalide.": "Invalid request.",
  "Données invalides.": "Invalid data.",
  "Choisis au moins un repas par jour.": "Choose at least one meal per day.",
  "Pas assez de recettes différentes pour remplir la semaine avec ces critères. Assouplis un critère.":
    "Not enough different recipes to fill the week with these settings. Relax one of them.",
  "Tu dois accepter l'accès immédiat et la renonciation au droit de rétractation.":
    "You must accept immediate access and waive your right of withdrawal.",
  "Aucun plat ne correspond à tes critères. Essaie d'ajouter un équipement, d'augmenter le temps de préparation ou de retirer des exclusions.":
    "No dish matches your settings. Try adding equipment, allowing more preparation time or removing exclusions.",
  "Aucun petit-déjeuner ne correspond à tes critères. Essaie de désactiver le petit-déjeuner ou d'assouplir tes exclusions.":
    "No breakfast matches your settings. Try turning off breakfast or relaxing your exclusions.",
  "Tu as déjà généré ton menu de la semaine avec l'offre gratuite. Passe Premium pour des générations illimitées.":
    "You've already generated this week's plan on the free plan. Go Premium for unlimited plans.",
  "Tu as utilisé tes 3 remplacements gratuits de la semaine. Passe Premium pour des remplacements illimités.":
    "You've used your 3 free swaps this week. Go Premium for unlimited swaps.",

  // ───────── Navigation de l'application ─────────
  "Navigation de l'application": "App navigation",
  "Tableau de bord": "Dashboard",
  Accueil: "Home",
  Planning: "Planner",
  "Générer un menu": "Generate a plan",
  Générer: "Generate",
  "Liste de courses": "Shopping list",
  Courses: "Shopping",
  Recettes: "Recipes",
  "Mode étudiant": "Student mode",
  Étudiant: "Student",
  "Profil & réglages": "Profile & settings",
  Profil: "Profile",
  "Passe Premium": "Go Premium",
  "Générations et remplacements illimités pour 3,99 €/mois.":
    "Unlimited plans and swaps for €3.99/month.",
  "Voir les offres": "See plans",
  "Connecté : {email}": "Signed in: {email}",
  "Se connecter pour sauvegarder": "Sign in to save",
  "Mode local : données sur cet appareil": "Local mode: data on this device",

  // ───────── Tableau de bord ─────────
  "Ta semaine en un coup d'œil.": "Your week at a glance.",
  "Nouveau menu": "New plan",
  "Générer mon menu": "Generate my plan",
  "Bienvenue sur MealBudget": "Welcome to MealBudget",
  "Génère ton premier menu : tu verras ici ton budget, tes dépenses estimées et ta progression de courses.":
    "Generate your first plan: you'll see your budget, estimated spending and shopping progress here.",
  "Configurer mon profil": "Set up my profile",
  "Budget de la semaine": "Weekly budget",
  "Dépenses estimées": "Estimated spending",
  "+{amount} au-dessus": "{amount} over",
  "{amount} de marge": "{amount} to spare",
  "Repas planifiés": "Planned meals",
  "{people} pers. · 7 jours": "{people} pers. · 7 days",
  "Économies potentielles": "Potential savings",
  "{count} remplacement(s) proposé(s)": "{count} swap(s) suggested",
  "Menu déjà optimisé": "Plan already optimised",
  "Au menu aujourd'hui": "On the menu today",
  "Progression des courses": "Shopping progress",
  "{checked} produits achetés sur {count}": "{checked} of {count} items bought",
  "{checked} produit acheté sur {count}": "{checked} of {count} items bought",
  "Ouvrir la liste de courses": "Open the shopping list",
  "Ton offre": "Your plan",
  "Premium : tout est illimité.": "Premium: everything is unlimited.",
  Gratuit: "Free",
  "Générations cette semaine": "Plans this week",
  "Remplacements cette semaine": "Swaps this week",
  "Passer Premium": "Go Premium",
  "Historique des semaines": "Past weeks",
  "Tes menus générés apparaîtront ici.":
    "Your generated plans will appear here.",
  "Semaine du {range}": "Week of {range}",
  Menu: "Plan",
  "En cours": "Current",
  "{meals} repas · {people} pers. · panier {total} / {budget}":
    "{meals} meals · {people} pers. · basket {total} / {budget}",
  "Au-dessus": "Over budget",
  "Dans le budget": "Within budget",
  "Supprimer ce menu": "Delete this plan",
  "{count} menu(s) plus ancien(s) masqué(s). L'historique complet est inclus dans":
    "{count} older plan(s) hidden. Full history is included in",
  "Supprimer ce menu ?": "Delete this plan?",
  "Le menu et sa liste de courses seront supprimés définitivement.":
    "The plan and its shopping list will be permanently deleted.",
  Annuler: "Cancel",
  "Menu supprimé": "Plan deleted",
  Supprimer: "Delete",

  // ───────── Planning, repas, budget ─────────
  "Pas encore de menu cette semaine": "No plan this week yet",
  "Génère ton premier planning : 7 jours de repas économiques et la liste de courses qui va avec.":
    "Generate your first plan: 7 days of budget meals and the shopping list that goes with it.",
  "Remplacement appliqué, budget recalculé.":
    "Swap applied, budget recalculated.",
  "Mon planning de la semaine": "My weekly plan",
  "{meals} repas · {people} personnes": "{meals} meals · {people} people",
  "{meals} repas · {people} personne": "{meals} meals · {people} person",
  "Budget dépassé de {amount}": "Over budget by {amount}",
  "Applique les économies proposées, remplace un repas par une option « moins chère » ou indique dans ton profil les produits que tu as déjà.":
    "Apply the suggested savings, swap a meal for a “cheaper” option or tell us in your profile what you already have.",
  "Jours de la semaine": "Days of the week",
  "Aujourd'hui": "Today",
  "{amount} consommés": "{amount} used",
  Portion: "Portion",
  Temps: "Time",
  Recette: "Recipe",
  Remplacer: "Swap",
  "Panier estimé": "Estimated basket",
  "À propos des prix": "About prices",
  "Prix indicatifs estimés (ordre de grandeur en supermarché discount), non issus d'un relevé en magasin. Les prix réels varient selon l'enseigne et la période : tu peux les modifier.":
    "Indicative estimated prices (order of magnitude in discount supermarkets), not taken from in-store price checks. Real prices vary by shop and season: you can edit them.",
  "Part du budget utilisée": "Share of budget used",
  "Il te reste {amount} sur ton budget": "{amount} left in your budget",
  "Consommé dans les repas": "Used in meals",
  "Restes en stock": "Leftovers in stock",
  "Le panier compte des conditionnements entiers (un paquet de pâtes, une boîte de tomates…) : les restes servent la semaine suivante.":
    "The basket counts whole packs (a bag of pasta, a tin of tomatoes…): leftovers are used the following week.",
  "Ton menu est déjà optimisé : aucun remplacement ne baisse le panier.":
    "Your plan is already optimised: no swap lowers the basket.",
  Appliquer: "Apply",

  // ───────── Remplacement, offre Premium, générateur ─────────
  "Remplacer ce repas": "Swap this meal",
  "{day} · {slot} · actuellement « {name} »":
    "{day} · {slot} · currently “{name}”",
  "Recherche des alternatives": "Finding alternatives",
  Réessayer: "Try again",
  "Aucune autre recette ne correspond à tes critères pour ce créneau. Assouplis ton profil (temps, équipement) pour plus de choix.":
    "No other recipe matches your settings for this slot. Relax your profile (time, equipment) for more choice.",
  "Remplacé par « {name} »": "Swapped for “{name}”",
  "Panier {delta} · budget recalculé": "Basket {delta} · budget recalculated",
  "Moins chère": "Cheaper",
  "Plus rapide": "Quicker",
  "Plus simple": "Simpler",
  "{count} ingrédients": "{count} ingredients",
  "{amount} / portion": "{amount} / portion",
  "Impact sur le panier de la semaine": "Impact on the weekly basket",
  "L'impact sur le panier tient compte des produits déjà achetés pour tes autres repas.":
    "The basket impact takes into account products already bought for your other meals.",
  "Aucun menu.": "No plan.",
  "Impossible de charger les alternatives.": "Couldn't load alternatives.",
  "Impossible de joindre le serveur. Réessaie.":
    "Can't reach the server. Try again.",
  "La génération a échoué. Réessaie dans un instant.":
    "Generation failed. Try again in a moment.",
  "Impossible de joindre le serveur. Vérifie ta connexion et réessaie.":
    "Can't reach the server. Check your connection and try again.",
  "Ton menu de la semaine est déjà généré":
    "This week's plan is already generated",
  "L'offre gratuite comprend 1 génération par semaine. Tu peux remplacer des repas dans ton planning, ou passer Premium pour des générations illimitées.":
    "The free plan includes 1 generated plan per week. You can swap meals in your planner, or go Premium for unlimited plans.",
  "Remplacements gratuits épuisés": "Free swaps used up",
  "L'offre gratuite comprend 3 remplacements de repas par semaine pour essayer. Passe Premium pour des remplacements illimités.":
    "The free plan includes 3 meal swaps per week to try it out. Go Premium for unlimited swaps.",
  "Plus tard": "Later",
  "Voir Premium · 3,99 €/mois": "See Premium · €3.99/month",
  "Avec tes critères, le panier le plus économique trouvé dépasse ton budget de {amount}. Pistes : indiquer les produits que tu as déjà, retirer un repas par jour, autoriser plus d'équipements ou de temps.":
    "With your settings, the cheapest basket found is {amount} over your budget. Ideas: enter the products you already have, drop a meal per day, allow more equipment or time.",
  "Ton menu de la semaine est prêt !": "Your weekly plan is ready!",
  "Indique tes contraintes : on s'occupe du reste, liste de courses comprise.":
    "Tell us your constraints: we'll handle the rest, shopping list included.",
  "Calcul du meilleur menu…": "Finding the best plan…",
  "Ton menu": "Your plan",
  "{count} personnes": "{count} people",
  "{count} personne": "{count} person",
  "Aucun repas": "No meals",
  "{count} repas sur 7 jours": "{count} meals over 7 days",
  "Max {minutes} min par repas": "Max {minutes} min per meal",
  "{count} produits déjà chez toi, utilisés en priorité":
    "{count} products you already have, used first",
  "{count} produit déjà chez toi, utilisé en priorité":
    "{count} product you already have, used first",
  "Offre gratuite : {count} générations restantes cette semaine.":
    "Free plan: {count} plans left this week.",
  "Offre gratuite : {count} génération restante cette semaine.":
    "Free plan: {count} plan left this week.",
  "Générer · {budget} · {count} repas": "Generate · {budget} · {count} meals",

  // ───────── Formulaire de préférences ─────────
  "Budget pour la semaine": "Budget for the week",
  "Le montant que tu veux dépenser en courses pour 7 jours.":
    "How much you want to spend on food shopping for 7 days.",
  Personnalisé: "Custom",
  "Budget personnalisé en euros": "Custom budget in euros",
  "€ / semaine": "€ / week",
  "Indique un budget d'au moins 5 €.": "Enter a budget of at least €5.",
  "Le budget maximum est de 500 €.": "The maximum budget is €500.",
  "Nombre de personnes": "Number of people",
  "Retirer une personne": "Remove a person",
  "Ajouter une personne": "Add a person",
  personnes: "people",
  personne: "person",
  "Repas à planifier chaque jour": "Meals to plan each day",
  "{count} repas par jour": "{count} meals a day",
  "Choisis au moins un repas.": "Choose at least one meal.",
  "Ce que tu as déjà (frigo, placard, congélateur)":
    "What you already have (fridge, cupboard, freezer)",
  "{count} produit(s) : le menu les utilisera en priorité, et seule la quantité manquante ira dans ta liste de courses.":
    "{count} product(s): the plan will use them first, and only the missing quantity goes on your shopping list.",
  "Facultatif. Indique ce qui traîne chez toi : le menu sera construit pour l'utiliser en priorité (moins de courses, moins de gaspillage).":
    "Optional. Tell us what's lying around at home: the plan will be built to use it first (less shopping, less waste).",
  "Équipement de cuisine": "Kitchen equipment",
  "Aucun équipement : uniquement des recettes sans cuisson.":
    "No equipment: no-cook recipes only.",
  "Sélectionne tout ce que tu as.": "Select everything you have.",
  "Aucun équipement": "No equipment",
  "Plats chauds ou froids ?": "Hot or cold meals?",
  "Plats chauds ou froids": "Hot or cold meals",
  "🔥 Plats chauds": "🔥 Hot meals",
  "Des plats chauds midi et soir : idéal en hiver.":
    "Hot meals for lunch and dinner: ideal in winter.",
  "🥪 Froid le midi, chaud le soir": "🥪 Cold lunch, hot dinner",
  "Salades, wraps et sandwichs à emporter le midi (sans micro-ondes sur place), un plat chaud le soir.":
    "Salads, wraps and sandwiches to take away at lunchtime (no microwave needed), a hot meal in the evening.",
  "🥗 Plats froids": "🥗 Cold meals",
  "Surtout des salades, wraps et sandwichs : idéal quand il fait chaud.":
    "Mostly salads, wraps and sandwiches: ideal when it's hot.",
  "Peu importe": "No preference",
  "Chaud ou froid, on choisit ce qui est le plus économique.":
    "Hot or cold, we pick whatever is cheapest.",
  "Temps maximum par repas": "Maximum time per meal",
  "Régime alimentaire": "Diet",
  "Allergies et intolérances": "Allergies and intolerances",
  "Facultatif. Sert uniquement à exclure des recettes ; tu peux le retirer à tout moment. Vérifie toujours les étiquettes.":
    "Optional. Only used to exclude recipes; you can remove it at any time. Always check labels.",
  "Aliments que tu n'aimes pas ou ne manges pas":
    "Foods you don't like or don't eat",
  "{count} aliment(s) exclu(s)": "{count} food(s) excluded",
  "Rechercher un aliment": "Search for a food",
  "Rechercher un aliment…": "Search for a food…",
  "Aucun aliment trouvé.": "No food found.",
  "Basiques toujours dans tes placards": "Staples always in your cupboards",
  "Considérés comme toujours disponibles (sel, huile, épices…) : jamais ajoutés au panier.":
    "Treated as always available (salt, oil, spices…): never added to the basket.",
  "Enseignes préférées": "Favourite shops",
  "Enregistré pour la future intégration des prix par magasin. Pour l'instant, les prix affichés sont indicatifs.":
    "Saved for future per-shop pricing. For now, prices shown are indicative.",

  // ───────── Stock et liste de courses ─────────
  "Produits déjà disponibles": "Products you already have",
  "à utiliser vite": "use soon",
  "Quantité de {name}": "Quantity of {name}",
  "Retirer {name}": "Remove {name}",
  "Ajouter un produit que tu as déjà": "Add a product you already have",
  "Ajouter un produit (ex. pâtes, œufs, carottes)…":
    "Add a product (e.g. pasta, eggs, carrots)…",
  "Aucun produit trouvé.": "No product found.",
  "Vider la liste (après tes courses ou quand tout est utilisé)":
    "Clear the list (after shopping or once everything is used)",
  "Ta liste de courses est vide": "Your shopping list is empty",
  "Elle se remplit automatiquement dès que tu génères ton menu de la semaine.":
    "It fills itself as soon as you generate your weekly menu.",
  "Liste de courses MealBudget (≈ {total})":
    "MealBudget shopping list (≈ {total})",
  "Liste copiée dans le presse-papiers": "List copied to the clipboard",
  "Impossible de copier la liste sur cet appareil.":
    "Couldn't copy the list on this device.",
  "{count} produits · regroupés par rayon":
    "{count} products · grouped by aisle",
  Copier: "Copy",
  Imprimer: "Print",
  "Liste réinitialisée": "List reset",
  Réinitialiser: "Reset",
  "{name} retiré de la liste": "{name} removed from the list",
  "Déjà chez toi : à sortir des placards":
    "Already at home: get them out of the cupboard",
  "Tu as indiqué les avoir déjà en quantité suffisante : ils ne sont pas comptés dans le panier.":
    "You said you already have enough of these: they aren't counted in the basket.",
  "Retirés de la liste": "Removed from the list",
  "Total du panier": "Basket total",
  "Dépasse ton budget de {amount}": "Over your budget by {amount}",
  "Budget : {amount}": "Budget: {amount}",
  "{checked}/{count} achetés": "{checked}/{count} bought",
  "Il te faut {qty}": "You need {qty}",
  "Tu en as déjà {owned} : il reste {left} à acheter":
    "You already have {owned}: {left} left to buy",
  "Pour : {recipes}": "For: {recipes}",
  Diminuer: "Decrease",
  Augmenter: "Increase",
  "Prix invalide": "Invalid price",
  "Prix de {name} mis à jour": "Price of {name} updated",
  "Prix d'un conditionnement": "Price per pack",
  "Valider le prix": "Confirm price",
  "Modifier le prix de {name}": "Edit the price of {name}",
  "Revenir au prix indicatif": "Back to the indicative price",
  "prix perso": "custom price",
  "Supprimer {name} de la liste": "Remove {name} from the list",

  // ───────── Compte, profil, offres, recettes ─────────
  "Comptes pas encore activés": "Accounts not enabled yet",
  "L'authentification n'est pas configurée sur ce site. Tu peux utiliser MealBudget sans compte : tes données restent sur cet appareil.":
    "Sign-in isn't set up on this site. You can use MealBudget without an account: your data stays on this device.",
  "Pas encore de compte ?": "No account yet?",
  "Créer un compte": "Create an account",
  "Mot de passe": "Password",
  "Mot de passe oublié ?": "Forgot your password?",
  "Se connecter": "Sign in",
  "Un lien de confirmation a été envoyé à {email}. Clique dessus pour activer ton compte.":
    "A confirmation link has been sent to {email}. Click it to activate your account.",
  "Déjà inscrit ?": "Already have an account?",
  "8 caractères minimum.": "8 characters minimum.",
  "72 caractères maximum.": "72 characters maximum.",
  "Confirme le mot de passe": "Confirm password",
  "J'accepte les": "I accept the",
  "conditions d'utilisation": "terms of use",
  "et la": "and the",
  "politique de confidentialité": "privacy policy",
  "Créer mon compte": "Create my account",
  "Retour à la connexion": "Back to sign in",
  "Si un compte existe pour {email}, un e-mail de réinitialisation vient d'être envoyé.":
    "If an account exists for {email}, a reset email has just been sent.",
  "Envoyer le lien": "Send the link",
  "Nouveau mot de passe": "New password",
  Enregistrer: "Save",
  "Essayer sans compte": "Try without an account",
  "Content de te revoir": "Welcome back",
  "Connecte-toi pour retrouver tes menus.":
    "Sign in to get your meal plans back.",
  "Vérifie ta boîte mail": "Check your inbox",
  "Crée ton compte": "Create your account",
  "Gratuit. Retrouve tes menus sur tous tes appareils.":
    "Free. Get your meal plans on all your devices.",
  "Mot de passe oublié": "Forgot password",
  "Reçois un lien pour choisir un nouveau mot de passe.":
    "Get a link to choose a new password.",
  "Choisis un mot de passe d'au moins 8 caractères.":
    "Choose a password of at least 8 characters.",
  "Adresse e-mail invalide.": "Invalid email address.",
  "Indique ton mot de passe.": "Enter your password.",
  "Les mots de passe ne correspondent pas.": "Passwords don't match.",
  "Tu dois accepter les conditions pour créer un compte.":
    "You must accept the terms to create an account.",
  "E-mail ou mot de passe incorrect.": "Incorrect email or password.",
  "Confirme d'abord ton adresse e-mail (lien reçu par e-mail).":
    "Confirm your email address first (link sent by email).",
  "Un compte existe déjà avec cette adresse.":
    "An account already exists with this address.",
  "Trop de tentatives. Réessaie dans quelques minutes.":
    "Too many attempts. Try again in a few minutes.",
  "Mot de passe refusé : choisis-en un plus robuste (8 caractères minimum).":
    "Password rejected: choose a stronger one (8 characters minimum).",
  "Une erreur est survenue. Réessaie dans un instant.":
    "Something went wrong. Try again in a moment.",
  "Ce lien a déjà été utilisé ou a expiré. Si tu viens de confirmer ton adresse, ton compte est actif : connecte-toi.":
    "This link has already been used or has expired. If you've just confirmed your address, your account is active: sign in.",
  "Ce lien est invalide ou a expiré. Recommence l'opération.":
    "This link is invalid or has expired. Please start again.",
  "Ce lien a expiré. Refais une demande de réinitialisation.":
    "This link has expired. Request a new reset link.",
  "Coche d'abord la case d'accès immédiat sous les offres.":
    "First tick the immediate-access box below the plans.",
  "Paiement indisponible.": "Payment unavailable.",
  "Le plus choisi": "Most popular",
  "−37 % vs mensuel": "−37% vs monthly",
  "Commencer gratuitement": "Start for free",
  "Gérer mon abonnement": "Manage my subscription",
  "Choisir l'annuel": "Choose yearly",
  "Paiement bientôt disponible": "Payment available soon",
  "Pour un abonnement Premium, je demande l'accès immédiat au service et je reconnais perdre mon droit de rétractation de 14 jours. J'accepte les":
    "For a Premium subscription, I request immediate access to the service and acknowledge that I lose my 14-day right of withdrawal. I accept the",
  "conditions générales": "terms and conditions",
  ". Résiliation possible à tout moment, effective en fin de période.":
    ". You can cancel at any time, effective at the end of the period.",
  "Les paiements ne sont pas encore activés sur ce site : aucun prélèvement n'est possible pour le moment.":
    "Payments aren't enabled on this site yet: no charge is possible for now.",
  "La création de compte est nécessaire pour s'abonner.":
    "You need an account to subscribe.",
  "Pour démarrer et tester": "To get started and try it out",
  "1 génération de menu par semaine": "1 meal plan generation per week",
  "Liste de courses complète et modifiable": "Complete, editable shopping list",
  "Toutes les recettes économiques": "All the budget recipes",
  "3 remplacements de repas par semaine pour essayer":
    "3 meal swaps per week to try it",
  "Historique des 4 dernières semaines": "History of the last 4 weeks",
  "Pour planifier sans limite": "To plan without limits",
  "/mois": "/month",
  "Générations de menus illimitées": "Unlimited meal plan generations",
  "Remplacement intelligent illimité": "Unlimited smart swaps",
  "Historique complet": "Full history",
  "Optimisation du budget : économies applicables sans limite":
    "Budget optimisation: apply savings without limits",
  "Plusieurs profils alimentaires enregistrés": "Several saved food profiles",
  Annuel: "Yearly",
  "Premium pendant 12 mois": "Premium for 12 months",
  "/an": "/year",
  "Tout Premium pendant 12 mois": "All of Premium for 12 months",
  "Soit environ 2,50 € par mois": "About €2.50 a month",
  "Étape {step} sur {total}": "Step {step} of {total}",
  Passer: "Skip",
  Progression: "Progress",
  Retour: "Back",
  "Calcul de ton menu…": "Building your menu…",
  "Indique un budget entre 5 et 500 €.": "Enter a budget between €5 and €500.",
  Continuer: "Continue",
  "Ton budget": "Your budget",
  "Combien veux-tu dépenser en courses cette semaine ?":
    "How much do you want to spend on groceries this week?",
  "Ta cuisine": "Your kitchen",
  "On ne te proposera que des recettes réalisables.":
    "We'll only suggest recipes you can actually make.",
  "Tes goûts": "Your tastes",
  "Régime, allergies et aliments à éviter.":
    "Diet, allergies and foods to avoid.",
  "Tes placards": "Your cupboards",
  "Ce que tu as déjà sera utilisé en priorité et ne sera pas racheté.":
    "What you already have will be used first and won't be bought again.",
  "Ton compte, tes préférences alimentaires et tes prix.":
    "Your account, food preferences and prices.",
  "Bienvenue dans Premium ! Tout est débloqué.":
    "Welcome to Premium! Everything is unlocked.",
  "Paiement reçu. L'activation de Premium peut prendre quelques instants.":
    "Payment received. Premium may take a few moments to activate.",
  "Abonnement mis à jour.": "Subscription updated.",
  "Portail indisponible.": "Portal unavailable.",
  Compte: "Account",
  "Mode local": "Local mode",
  "Tes menus et préférences sont enregistrés uniquement dans ce navigateur.":
    "Your meal plans and preferences are only saved in this browser.",
  "Les comptes utilisateurs seront disponibles une fois l'authentification configurée sur ce site.":
    "User accounts will be available once sign-in is set up on this site.",
  "Offre gratuite": "Free plan",
  Mensuel: "Monthly",
  "résilié, actif jusqu'au {date}": "cancelled, active until {date}",
  "renouvellement le {date}": "renews on {date}",
  "Tu es déconnecté.": "You're signed out.",
  "Se déconnecter": "Sign out",
  "Crée un compte pour retrouver tes menus sur tous tes appareils.":
    "Create an account to get your meal plans on all your devices.",
  "Profil alimentaire": "Food profile",
  "Utilisé par défaut pour générer tes menus.":
    "Used by default to generate your meal plans.",
  "Profil enregistré": "Profile saved",
  "Annuler les modifications": "Discard changes",
  "Profils alimentaires": "Food profiles",
  "Enregistre plusieurs profils (colocation, famille, régime spécifique).":
    "Save several profiles (flatshare, family, specific diet).",
  "Fonction Premium": "Premium feature",
  "Passe Premium pour enregistrer et basculer entre plusieurs profils.":
    "Go Premium to save and switch between several profiles.",
  "Voir Premium": "See Premium",
  "Nom du profil": "Profile name",
  "Nom (ex. Coloc)": "Name (e.g. Flatshare)",
  "Profil « {name} » activé": "Profile “{name}” activated",
  Utiliser: "Use",
  "Supprimer {name}": "Delete {name}",
  "Aucun profil enregistré.": "No saved profile.",
  "Mes prix": "My prices",
  "Remplace les prix indicatifs par ceux de ton magasin : menus et listes sont recalculés.":
    "Replace the indicative prices with your shop's: meal plans and lists are recalculated.",
  "Rechercher un produit": "Search for a product",
  "Rechercher un produit…": "Search for a product…",
  Produit: "Product",
  Indicatif: "Indicative",
  "Mon prix": "My price",
  "Mon prix pour {name}": "My price for {name}",
  "Revenir au prix indicatif pour {name}":
    "Back to the indicative price for {name}",
  "Données sur cet appareil": "Data on this device",
  "Menus, listes et préférences enregistrés dans ce navigateur.":
    "Meal plans, lists and preferences saved in this browser.",
  "Effacer les données locales": "Clear local data",
  "Effacer les données de cet appareil ?": "Clear this device's data?",
  "Tes menus, listes de courses, prix personnalisés et préférences enregistrés dans ce navigateur seront supprimés. Les données de ton compte en ligne ne sont pas concernées.":
    "Your meal plans, shopping lists, custom prices and preferences saved in this browser will be deleted. Your online account data is not affected.",
  "Données locales effacées": "Local data cleared",
  Effacer: "Clear",
  "Retirée de tes favoris": "Removed from your favourites",
  "Ajoutée à tes favoris": "Added to your favourites",
  "Retirer {name} des favoris": "Remove {name} from favourites",
  "Ajouter {name} aux favoris": "Add {name} to favourites",
  "Dans mes favoris": "In my favourites",
  "Ajouter aux favoris": "Add to favourites",
  "Retirer des favoris": "Remove from favourites",
  "Rechercher une recette": "Search for a recipe",
  "Rechercher une recette…": "Search for a recipe…",
  Tout: "All",
  "Petits-déjeuners": "Breakfasts",
  Plats: "Main dishes",
  Toutes: "All",
  "Mes favoris": "My favourites",
  "À emporter (froid)": "To take away (cold)",
  "{count} recettes · triées du moins cher au plus cher":
    "{count} recipes · sorted from cheapest to most expensive",
  "{count} recette · triées du moins cher au plus cher":
    "{count} recipe · sorted from cheapest to most expensive",
  "Aucun favori pour l'instant : touche le cœur d'une recette pour la retrouver ici.":
    "No favourites yet: tap a recipe's heart to find it here.",
  "Aucune recette ne correspond à ces filtres.":
    "No recipe matches these filters.",
  "Moins de 1 €": "Under €1",
  "Coût estimé par portion inférieur à 1 €.":
    "Estimated cost per serving under €1.",
  "Moins de 2 €": "Under €2",
  "Coût estimé par portion inférieur à 2 €.":
    "Estimated cost per serving under €2.",
  "Repas à moins de 3 €": "Meals under €3",
  "Plats principaux à moins de 3 € la portion.":
    "Main dishes under €3 per serving.",
  "Au micro-ondes": "Microwave",
  "Réalisables avec un simple micro-ondes (ou sans cuisson).":
    "Can be made with just a microwave (or no cooking).",
  "Sans four": "No oven",
  "Aucun four nécessaire.": "No oven needed.",
  "5 ingrédients max": "5 ingredients max",
  "5 ingrédients au maximum, hors sel, poivre, huile et assaisonnements facultatifs.":
    "5 ingredients at most, not counting salt, pepper, oil and optional seasonings.",
  "Meal prep": "Meal prep",
  "À cuisiner en grande quantité : se garde 2 à 3 jours au frais.":
    "Cook in bulk: keeps 2 to 3 days in the fridge.",
  "Longue conservation": "Long shelf life",
  "Uniquement des produits de placard ou surgelés.":
    "Only cupboard or frozen products.",
  "Petit budget, petite cuisine, peu de temps : les recettes qui vont avec.":
    "Small budget, small kitchen, little time: the recipes to match.",
  "Menu étudiant de la semaine": "Student menu for the week",
  "{count} recettes": "{count} recipes",
  "Recettes économiques": "Budget recipes",
  "{count} recettes simples, calculées à partir de leurs ingrédients.":
    "{count} simple recipes, costed from their ingredients.",

  // ───────── Validation ─────────
  "Budget minimum : 5 €": "Minimum budget: €5",
  "Budget maximum : 500 €": "Maximum budget: €500",

  // ───────── Titres des onglets ─────────
  "Planning de la semaine": "Weekly planner",
  "Générateur de menus économiques": "Budget meal plan generator",
  "Profil et paramètres": "Profile and settings",
  "Recettes économiques et simples": "Simple budget recipes",
  "Mode étudiant : recettes à moins de 2 €, micro-ondes, meal prep": "Student mode: recipes under €2, microwave, meal prep",
  "Connexion": "Sign in",
  "Créer mon menu": "Create my meal plan",

  // ───────── Frigo, rappel du dimanche, liste partagée, parrainage ─────────
  "Tu as été invité par un ami : ton premier mois Premium (offre mensuelle) est offert.": "A friend invited you: your first month of Premium (monthly plan) is free.",
  "Vider mon frigo": "Empty my fridge",
  "Frigo": "Fridge",
  "Des recettes avec ce qu'il te reste, sans courses ou presque.": "Recipes with what you have left, with little or no shopping.",
  "Parrainer un ami": "Refer a friend",
  "Offre 1 mois de Premium à un ami et gagne 1 mois.": "Give a friend 1 month of Premium and earn 1 month.",
  "Ce que j'ai chez moi": "What I have at home",
  "Les basiques de placard (sel, huile, épices…) de ton profil sont comptés automatiquement.": "The pantry basics from your profile (salt, oil, spices…) are counted automatically.",
  "Ajoute au moins un produit (ex. œufs, pâtes, courgettes) pour voir les recettes possibles.": "Add at least one product (e.g. eggs, pasta, courgettes) to see what you can cook.",
  "Aucune recette ne correspond pour l'instant. Ajoute d'autres produits ou vérifie ton régime dans ton profil.": "No recipe matches yet. Add more products or check your diet in your profile.",
  "Tu as tout ce qu'il faut ({count})": "You have everything you need ({count})",
  "Aucune recette complète avec ce stock : regarde juste en dessous, il manque peu.": "No complete recipe with this stock: look just below, you're only missing a little.",
  "Il manque 1 ou 2 produits ({count})": "Missing 1 or 2 products ({count})",
  "utilise tes produits à consommer vite": "uses your products to eat soon",
  "Utilise :": "Uses:",
  "Rien à acheter": "Nothing to buy",
  "À acheter : {items} (≈ {cost})": "To buy: {items} (≈ {cost})",
  "Indique ce qu'il te reste : on te montre ce que tu peux cuisiner avec, sans courses ou presque.": "Tell us what you have left: we'll show you what you can cook with it, with little or no shopping.",
  "Je planifie mes repas avec MealBudget : menu de la semaine et liste de courses dans mon budget. Avec mon lien, ton 1er mois Premium est offert :": "I plan my meals with MealBudget: a weekly meal plan and shopping list within my budget. With my link, your first month of Premium is free:",
  "Lien copié": "Link copied",
  "Impossible de copier le lien sur cet appareil.": "Can't copy the link on this device.",
  "Ton lien de parrainage": "Your referral link",
  "Crée un compte gratuit pour obtenir ton lien de parrainage.": "Create a free account to get your referral link.",
  "Ton lien n'est pas disponible pour le moment. Réessaie plus tard.": "Your link isn't available right now. Please try again later.",
  "Copier le lien": "Copy link",
  "Envoyer à un ami": "Send to a friend",
  "E-mail": "E-mail",
  "Ton code : {code}": "Your code: {code}",
  "Comment ça marche": "How it works",
  "1. Partage ton lien": "1. Share your link",
  "Envoie-le à tes amis, colocs ou à ta famille.": "Send it to your friends, flatmates or family.",
  "2. Ton ami s'inscrit": "2. Your friend signs up",
  "Il crée son compte avec ton lien et reçoit son premier mois Premium offert sur l'offre mensuelle.": "They create their account with your link and get their first month of Premium free on the monthly plan.",
  "3. Tu gagnes 1 mois": "3. You earn 1 month",
  "Dès que ton ami paie son premier mois, 1 mois Premium (3,99 €) est déduit de ta prochaine facture.": "As soon as your friend pays for their first month, 1 month of Premium (€3.99) is deducted from your next invoice.",
  "Jusqu'à {cap} mois gagnés par an. Si tu n'es pas encore abonné, tes mois sont mis de côté et déduits dès que tu passes Premium.": "Up to {cap} months earned per year. If you're not subscribed yet, your months are kept and deducted as soon as you go Premium.",
  "Conditions": "Terms",
  "Ton bilan": "Your summary",
  "Amis inscrits": "Friends signed up",
  "Amis abonnés": "Friends subscribed",
  "Mois gagnés": "Months earned",
  "{count} mois en attente : ils seront déduits dès que tu passeras Premium.": "{count} month(s) waiting: they'll be deducted as soon as you go Premium.",
  "Parrainage": "Referral",
  "Rappel du dimanche": "Sunday reminder",
  "Un e-mail le dimanche après-midi pour préparer ton menu de la semaine. Désinscription en un clic.": "An e-mail on Sunday afternoon to plan your week's meals. One-click unsubscribe.",
  "Impossible d'enregistrer le rappel.": "Couldn't save the reminder.",
  "Rappel activé : rendez-vous dimanche !": "Reminder on: see you on Sunday!",
  "Rappel désactivé.": "Reminder off.",
  "Tu veux un petit rappel par e-mail le dimanche pour préparer ta semaine ?": "Want a little e-mail reminder on Sundays to plan your week?",
  "Oui, me le rappeler": "Yes, remind me",
  "Non merci": "No thanks",
  "Impossible de créer le lien de partage.": "Couldn't create the share link.",
  "Lien désactivé : il ne fonctionne plus.": "Link turned off: it no longer works.",
  "Impossible de désactiver le lien.": "Couldn't turn off the link.",
  "Notre liste de courses": "Our shopping list",
  "On fait les courses ensemble ? Coche ce que tu prends :": "Shall we shop together? Tick what you pick up:",
  "Partagée": "Shared",
  "Partager": "Share",
  "Faire les courses à plusieurs": "Shop together",
  "Envoie le lien à ton coloc ou ta famille : chacun coche ce qu'il met dans le panier, la liste se met à jour chez tout le monde. Pas besoin de compte pour l'ouvrir.": "Send the link to your flatmate or family: everyone ticks what they put in the basket and the list updates for everyone. No account needed to open it.",
  "Le partage nécessite un compte gratuit, pour que la liste soit enregistrée en ligne.": "Sharing requires a free account, so the list is saved online.",
  "Cette liste n'est pas encore enregistrée dans ton compte. Réessaie dans un instant.": "This list isn't saved to your account yet. Try again in a moment.",
  "Lien de partage": "Share link",
  "Toute personne qui a ce lien peut voir la liste et cocher des produits. Tu peux le désactiver à tout moment.": "Anyone with this link can see the list and tick items. You can turn it off at any time.",
  "Aucun lien actif pour le moment.": "No active link yet.",
  "Désactiver le lien": "Turn off link",
  "Envoyer": "Send",
  "Créer le lien de partage": "Create share link",
  "Modification non enregistrée. Vérifie ta connexion.": "Change not saved. Check your connection.",
  "Ce lien de partage n'est plus actif.": "This share link is no longer active.",
  "Demande un nouveau lien à la personne qui t'a envoyé la liste.": "Ask the person who sent you the list for a new link.",
  "Liste de courses partagée": "Shared shopping list",
  "Coche ce que tu mets dans le panier : la liste se met à jour chez tout le monde.": "Tick what you put in the basket: the list updates for everyone.",
  "Toi aussi, mange bien avec un petit budget": "Eat well on a small budget too",
  "MealBudget prépare ton menu de la semaine et ta liste de courses. Avec ce lien, ton premier mois Premium est offert.": "MealBudget plans your weekly meals and shopping list. With this link, your first month of Premium is free.",
  "MealBudget prépare ton menu de la semaine et ta liste de courses dans ton budget.": "MealBudget plans your weekly meals and shopping list within your budget.",
  "Essayer gratuitement": "Try it free",
  "Désinscription": "Unsubscribe",

  // ───────── Restes du lendemain, batch cooking, dépenses, application installable ─────────
  "Génère ton menu : on te prépare ensuite ta session de batch cooking du dimanche.": "Generate your meal plan: we'll then prepare your Sunday batch cooking session.",
  "Aucun plat de ton menu du lundi au mercredi ne se conserve bien plusieurs jours. Active les « Restes du lendemain » ou génère un nouveau menu pour en avoir.": "None of your Monday to Wednesday dishes keeps well for several days. Turn on \"Next-day leftovers\" or generate a new plan to get some.",
  "Laver et couper les légumes": "Wash and chop the vegetables",
  "Cuire les féculents en une seule fois": "Cook the starches in one go",
  "Égoutte, ajoute un filet d'huile pour éviter qu'ils collent, puis laisse refroidir.": "Drain, add a drizzle of oil so they don't stick, then let them cool.",
  "Cuisiner les plats, du plus long au plus court": "Cook the dishes, longest first",
  "Lance le plat le plus long d'abord : tu prépares les suivants pendant qu'il cuit.": "Start the longest dish first: prepare the next ones while it cooks.",
  "Refroidir, mettre en boîtes, étiqueter": "Cool, pack, label",
  "Laisse refroidir moins de 2 h, répartis par repas dans des boîtes hermétiques et note le jour dessus. Au frigo, tout se garde jusqu'à mercredi.": "Let it cool for less than 2 hours, split it by meal into airtight containers and write the day on them. In the fridge, everything keeps until Wednesday.",
  "Un repas prévu plus tard ? Mets sa boîte au congélateur et sors-la au frigo la veille.": "A meal planned for later? Put its container in the freezer and move it to the fridge the day before.",
  "Ta session du dimanche": "Your Sunday session",
  "≈ {minutes}": "≈ {minutes}",
  "{dishes} plats · {meals} repas prêts d'avance": "{dishes} dishes · {meals} meals ready ahead",
  "{portions} portions · {minutes} · pour {days}": "{portions} servings · {minutes} · for {days}",
  "Le reste de la semaine": "The rest of the week",
  "Ces plats sont meilleurs frais : prépare-les le jour même.": "These dishes are best fresh: make them on the day.",
  "Voir mon planning": "See my meal plan",
  "Batch cooking du dimanche": "Sunday batch cooking",
  "Cuisine en une fois les plats du début de semaine : tu n'as plus qu'à réchauffer jusqu'à mercredi.": "Cook the early-week dishes in one go: you just reheat until Wednesday.",
  "Cuisine en une fois les plats du début de semaine.": "Cook the early-week dishes in one go.",
  "Batch cooking": "Batch cooking",
  "Batch": "Batch",
  "Restes d'hier soir": "Last night's leftovers",
  "Cuisine x2 : la moitié pour demain midi": "Cook x2: half for tomorrow's lunch",
  "2 min": "2 min",
  "à réchauffer": "to reheat",
  "Restes du lendemain": "Next-day leftovers",
  "Le dîner est cuisiné en double : la moitié fait ton déjeuner du lendemain. Tu cuisines une seule fois par jour.": "Dinner is cooked in a double batch: half becomes the next day's lunch. You cook only once a day.",
  "Pas de connexion": "No connection",
  "Cette page n'est pas disponible hors ligne. Ta liste de courses et ton planning, eux, restent consultables.": "This page isn't available offline. Your shopping list and meal plan are still available.",
  "Ma liste de courses": "My shopping list",
  "Mon planning": "My meal plan",
  "Hors ligne": "Offline",
  "Installe MealBudget sur ton téléphone": "Install MealBudget on your phone",
  "Accès en un clic depuis l'écran d'accueil, et ta liste de courses reste lisible sans réseau au magasin.": "One-tap access from your home screen, and your shopping list stays readable without signal in the shop.",
  "Sur iPhone : appuie sur": "On iPhone: tap",
  "puis « Sur l'écran d'accueil ». Ta liste de courses restera lisible sans réseau.": "then \"Add to Home Screen\". Your shopping list will stay readable without signal.",
  "Installer l'application": "Install the app",
  "Fermer": "Close",
  "Pas encore de dépenses": "No spending yet",
  "Génère ton menu, fais tes courses, puis note le montant de ton ticket sur la liste de courses.": "Generate your plan, do your shopping, then enter your receipt total on the shopping list.",
  "Économisé par rapport au budget": "Saved compared to budget",
  "Dépassement du budget": "Over budget",
  "{count} semaine(s) saisie(s)": "{count} week(s) entered",
  "Dépense moyenne par semaine": "Average spending per week",
  "Total payé": "Total paid",
  "Aucun montant saisi pour l'instant. Après tes courses, note le total de ton ticket sur la": "No amount entered yet. After shopping, enter your receipt total on the",
  "liste de courses": "shopping list",
  "Payé chaque semaine": "Paid each week",
  "Payé": "Paid",
  "Budget": "Budget",
  "Détail par semaine": "Weekly breakdown",
  "Semaine du": "Week of",
  "Estimé": "Estimated",
  "Écart": "Difference",
  "Écart : négatif quand tu as dépensé moins que ton budget.": "Difference: negative when you spent less than your budget.",
  "Graphique des montants payés par semaine, comparés au budget. Le détail est dans le tableau ci-dessous.": "Chart of amounts paid per week, compared with the budget. Details are in the table below.",
  "Semaine du {date}": "Week of {date}",
  "non saisi": "not entered",
  "Mes dépenses": "My spending",
  "Dépenses": "Spending",
  "Ce que tu as vraiment payé en caisse, semaine après semaine.": "What you actually paid at the checkout, week after week.",
  "Montant invalide": "Invalid amount",
  "Montant enregistré": "Amount saved",
  "Ton ticket de caisse": "Your receipt",
  "Combien as-tu payé pour ces courses ?": "How much did you pay for this shopping?",
  "ex. 23,40": "e.g. 23.40",
  "Enregistrer le montant": "Save amount",
  "Modifier le montant": "Edit amount",
  "{amount} de moins que ton budget": "{amount} under your budget",
  "{amount} au-dessus de ton budget": "{amount} over your budget",
  "Voir mes dépenses": "See my spending",

  // ───────── Restes du lendemain, batch cooking, dépenses, application installable ─────────
  "{portions} portion · {minutes} · pour {days}": "{portions} serving · {minutes} · for {days}",
};
