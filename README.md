# Belote malgache

## 1. Firebase (https://console.firebase.google.com)
1. **Ajouter un projet** (Analytics inutile).
2. **Authentication** > Commencer > Méthode de connexion > **Google** > Activer, choisir l’e-mail d’assistance, Enregistrer.
3. **Realtime Database** > Créer une base > choisir la région > **mode verrouillé**.
4. Onglet **Règles** : remplacer tout par le contenu de `database.rules.json` > **Publier**.
5. Roue ⚙️ > Paramètres du projet > Vos applications > icône **Web `</>`** > enregistrer. Copier les valeurs de `firebaseConfig` dans `firebase-config.js` (vérifier que `databaseURL` est présent).

## 2. GitHub
1. Créer un dépôt **public**, par exemple `belote`.
2. **Add file > Upload files** : envoyer les 5 fichiers à la racine > Commit.
3. **Settings > Pages** : Source « Deploy from a branch », branche `main`, dossier `/ (root)` > Save.
4. L’adresse sera `https://TON-PSEUDO.github.io/belote/`.

## 3. Autoriser le domaine
Firebase > Authentication > Paramètres > **Domaines autorisés** > ajouter `TON-PSEUDO.github.io`.

## 4. Tester
Ouvrir l’adresse dans Chrome ou Safari (pas dans le navigateur de Messenger ou Facebook), avec deux comptes Google sur deux appareils.

## Bon à savoir
- La clé `apiKey` peut être publique : la protection vient des règles.
- Les mains sont transmises à tous les joueurs du salon : jouez entre amis.
- Le créateur doit garder le jeu ouvert à l’écran : son téléphone fait tourner la partie.
