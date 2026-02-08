#!/bin/bash
# 🧬 Longevity Tracker — Script d'installation
# À exécuter sur le Raspberry Pi 4

set -e

echo ""
echo "🧬 ═══════════════════════════════════════════"
echo "   LONGEVITY TRACKER — Installation"
echo "   Thomas & Iana"
echo "═══════════════════════════════════════════════"
echo ""

# Vérifier Docker
if ! command -v docker &> /dev/null; then
    echo "❌ Docker n'est pas installé."
    echo "   Installe-le avec: curl -fsSL https://get.docker.com | sh"
    echo "   Puis: sudo usermod -aG docker $USER"
    exit 1
fi

echo "✅ Docker trouvé"

# Vérifier Docker Compose
if ! docker compose version &> /dev/null; then
    echo "❌ Docker Compose n'est pas disponible."
    echo "   Installe-le avec: sudo apt install docker-compose-plugin"
    exit 1
fi

echo "✅ Docker Compose trouvé"

# Créer le dossier data
mkdir -p data
echo "✅ Dossier data/ créé"

# Build et lancement
echo ""
echo "🔨 Construction de l'application (ça peut prendre 2-5 minutes la première fois)..."
echo ""
docker compose up -d --build

echo ""
echo "═══════════════════════════════════════════════"
echo "🎉 C'EST PRÊT !"
echo "═══════════════════════════════════════════════"
echo ""

# Trouver l'IP locale
LOCAL_IP=$(hostname -I | awk '{print $1}')

echo "📱 Ouvre cette URL sur ton téléphone :"
echo ""
echo "   👉 http://${LOCAL_IP}:3000"
echo ""
echo "💡 Pour installer comme app :"
echo "   1. Ouvre l'URL dans Chrome"
echo "   2. Menu ⋮ → 'Ajouter à l'écran d'accueil'"
echo ""
echo "📊 La base de données est dans : ./data/longevity.db"
echo "📸 Les photos seront dans :     ./data/photos/"
echo ""
echo "🔧 Commandes utiles :"
echo "   docker compose logs -f        # Voir les logs"
echo "   docker compose restart         # Redémarrer"
echo "   docker compose down            # Arrêter"
echo ""
