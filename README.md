# 🧬 Longevity Tracker — App Couple Thomas & Iana

Application web mobile auto-hébergée sur Raspberry Pi 4.
Suivi supplémentation, entraînement, analyses sanguines, poids, progression.

## 🏗️ Architecture (simple)

```
TON TÉLÉPHONE (navigateur)
        │
        ▼
   Raspberry Pi 4 (Docker)
   ┌──────────────────────┐
   │  Caddy (HTTPS)       │  ← rend l'app installable sur téléphone
   │       │              │
   │  Node.js (API)       │  ← gère les données
   │       │              │
   │  SQLite (base)       │  ← stocke tout sur ton SSD 2To
   │       │              │
   │  React (interface)   │  ← l'app que tu vois sur l'écran
   └──────────────────────┘
```

## 📱 Ce que ça fait

- **2 profils** : Thomas (longévité) et Iana (reprise step)
- **Gestion stock suppléments** : alertes quand il faut recommander, lien iHerb
- **Suivi poids** avec graphiques d'évolution
- **Bilan sanguin** : tous les marqueurs avec zones optimales colorées
- **Progression tractions** (Thomas) / Mensurations (Iana)
- **Log entraînement** : séance du jour, historique, ressenti
- **Programme step automatique** (Iana) : calcule la phase selon les semaines post-op
- **Protocole quotidien** : rappel des compléments heure par heure
- **PWA installable** : se comporte comme une vraie app sur le téléphone

## 🚀 Installation sur ton Raspberry Pi 4

### Prérequis
- Docker et Docker Compose installés (tu les as déjà pour Clawdbot)
- Ton Pi connecté au réseau local

### Étapes

```bash
# 1. Copie le dossier longevity-app sur ton Pi (via SCP ou clé USB)
scp -r longevity-app/ pi@<IP_DU_PI>:~/

# 2. Connecte-toi au Pi
ssh pi@<IP_DU_PI>

# 3. Va dans le dossier
cd ~/longevity-app

# 4. Lance tout
docker compose up -d --build

# 5. C'est prêt !
# Ouvre sur ton téléphone : http://<IP_DU_PI>:3000
```

### Pour accéder depuis l'extérieur (hors maison)

Option simple : **Tailscale** (gratuit, déjà peut-être sur ton Pi)
```bash
# Sur le Pi
curl -fsSL https://tailscale.com/install.sh | sh
sudo tailscale up
# Note l'IP Tailscale (100.x.x.x)
# Sur ton téléphone : installe Tailscale aussi
# Accède à http://100.x.x.x:3000 depuis n'importe où
```

Option avancée : **Cloudflare Tunnel** (gratuit, nom de domaine custom)

### Installer comme app sur le téléphone

1. Ouvre l'URL dans Chrome/Safari
2. Menu ⋮ → "Ajouter à l'écran d'accueil"
3. L'app apparaît avec son icône comme une vraie app

## 🔧 Commandes utiles

```bash
# Voir les logs
docker compose logs -f

# Redémarrer
docker compose restart

# Arrêter
docker compose down

# Mettre à jour (après modif du code)
docker compose up -d --build

# Sauvegarder la base de données
cp data/longevity.db data/longevity.db.backup
```

## 📁 Structure des fichiers

```
longevity-app/
├── docker-compose.yml     ← orchestre tout
├── Dockerfile             ← construit le conteneur
├── package.json           ← dépendances Node.js
├── vite.config.js         ← config du build React
├── index.html             ← point d'entrée web
├── server/
│   └── index.js           ← API backend (Express + SQLite)
├── src/
│   ├── main.jsx           ← point d'entrée React
│   └── App.jsx            ← l'application complète
├── public/
│   ├── manifest.json      ← config PWA (icône, nom)
│   └── sw.js              ← service worker (fonctionne hors ligne)
└── data/                  ← créé automatiquement, contient la BDD
    └── longevity.db       ← ta base SQLite (sur le SSD)
```

## ❓ FAQ

**Q: C'est quoi React/Vite ?**
React = le code de l'interface. Vite = l'outil qui le transforme en site web.
Tu n'as pas besoin de les connaître. Docker s'occupe de tout construire.

**Q: Mes données sont où ?**
Dans `data/longevity.db` sur ton SSD. C'est un fichier SQLite.
Pense à le sauvegarder de temps en temps.

**Q: Ça consomme combien sur le Pi ?**
Quasi rien. ~50 Mo de RAM, CPU minimal. Ton Clawdbot consomme 10x plus.

**Q: Je peux modifier l'app ?**
Oui ! Le code est dans `src/App.jsx`. Modifie, puis `docker compose up -d --build`.

**Q: Et si je veux ajouter les photos de progression ?**
C'est prévu dans la roadmap. On peut ajouter un upload d'images qui seront
stockées sur ton SSD dans un dossier `data/photos/`.
