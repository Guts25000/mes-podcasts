# Mes Podcasts

Une appli web installable (PWA) pour écouter tes podcasts téléchargés sur n'importe quel appareil, avec un lecteur façon Apple Music.

## Ce que fait l'appli

- **Bibliothèque** : un podcast par dossier, avec sa pochette (ou une pochette générée automatiquement).
- **Lecteur plein écran** : -15 s / +30 s, épisode précédent/suivant, vitesse (0,75× à 2×), minuteur de sommeil, barre de progression.
- **Reprise** : la position de chaque épisode est mémorisée ; l'appli rouvre sur le dernier épisode écouté.
- **Écran verrouillé, écouteurs, voiture** : titre, pochette et boutons via la Media Session.
- **Enchaînement** : à la fin d'un épisode, le suivant non écouté démarre.
- **Playlists** : des favoris (le cœur dans le lecteur) et des playlists perso, enregistrées sur chaque appareil.
- **Salons d'écoute** : l'hôte crée un salon et donne un code de 5 lettres ; les invités entendent le même épisode au même moment et peuvent proposer un épisode, que l'hôte lance ou refuse. Connexion directe entre appareils (WebRTC, via le serveur de mise en relation gratuit de PeerJS).
- **Installable** : « Sur l'écran d'accueil » sur iPhone, « Installer l'appli » sur Android et ordinateur.

## Ajouter des épisodes (page de gestion)

Le plus simple : ouvre **`/admin.html`** sur le site (par exemple `https://<pseudo>.github.io/mes-podcasts/admin.html`). Tu y glisses tes fichiers audio, choisis le podcast, ajoutes une image et des tags, puis cliques **Publier**. Tu peux aussi modifier ou supprimer un épisode déjà en ligne.

La page demande une **clé GitHub** (fine-grained token, limitée au dépôt, permission *Contents : Read and write*) : sans cette clé, personne ne peut rien modifier. La clé reste dans ton navigateur. Limite : 100 Mo par fichier.

Les titres, tags et images d'épisode sont enregistrés dans `audio/<podcast>/meta.json` et `audio/<podcast>/covers/`.

## Ajouter des épisodes à la main

Range tes fichiers dans `audio/`, un sous-dossier par podcast :

```
audio/
  Mon podcast/
    cover.jpg                 ← facultatif
    01 - Premier épisode.mp3
    02 - Deuxième épisode.mp3
```

À chaque envoi sur GitHub, `library.json` est régénéré et le site republié automatiquement (environ 1 minute). Le titre vient du tag ID3 du MP3 s'il existe, sinon du nom de fichier. Les épisodes sont triés par nom de fichier : numérote-les (`01`, `02`…) pour garder l'ordre.

**Limites de GitHub** : 25 Mo par fichier via le site github.com, 100 Mo par fichier avec GitHub Desktop, et environ 1 Go au total conseillé. Au-delà, il faudra passer à un autre stockage (Cloudflare R2, par exemple).

## Mise en ligne sur GitHub Pages

1. Crée un dépôt sur GitHub et envoie-y le contenu de ce dossier (le plus simple : l'appli **GitHub Desktop**).
2. Dans le dépôt : **Settings → Pages → Build and deployment → Source : GitHub Actions**.
3. Le site est publié à l'adresse `https://<ton-pseudo>.github.io/<nom-du-dépôt>/`.

⚠️ Avec un compte GitHub gratuit, le dépôt doit être **public** pour utiliser Pages : toute personne qui a le lien peut écouter les fichiers.

## Tester en local

```
node scripts/build-library.mjs .
npx serve .        # ou tout autre petit serveur web qui gère les requêtes « Range »
```
