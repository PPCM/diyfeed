#!/bin/bash
# Script de configuration et démarrage pour DIYFeed

# Couleurs pour les messages
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Fonction pour afficher les messages
print_message() {
    echo -e "${BLUE}[DIYFeed]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Vérifier si Docker et Docker Compose sont installés
check_docker() {
    print_message "Vérification de Docker et Docker Compose..."
    
    if ! command -v docker &> /dev/null; then
        print_error "Docker n'est pas installé. Veuillez l'installer avant de continuer."
        exit 1
    fi
    
    if ! command -v docker-compose &> /dev/null; then
        print_error "Docker Compose n'est pas installé. Veuillez l'installer avant de continuer."
        exit 1
    fi
    
    print_success "Docker et Docker Compose sont installés."
}

# Configurer les variables d'environnement
setup_env() {
    print_message "Configuration des variables d'environnement..."
    
    if [ ! -f .env ]; then
        print_message "Création du fichier .env à partir de .env.example..."
        cp .env.example .env
        
        # Générer un secret de session aléatoire
        SESSION_SECRET=$(openssl rand -hex 32)
        sed -i "s/change_this_to_a_secure_random_string/$SESSION_SECRET/g" .env
        
        # Générer un mot de passe MongoDB aléatoire
        MONGO_PASSWORD=$(openssl rand -hex 16)
        sed -i "s/change_this_to_a_secure_password/$MONGO_PASSWORD/g" .env
        
        print_success "Fichier .env créé avec des valeurs sécurisées."
    else
        print_warning "Le fichier .env existe déjà. Aucune modification n'a été effectuée."
    fi
    
    # Configurer le backend
    if [ ! -f backend/.env ]; then
        print_message "Création du fichier backend/.env à partir de backend/.env.example..."
        cp backend/.env.example backend/.env
        
        # Utiliser les mêmes valeurs que dans le fichier .env principal
        source .env
        sed -i "s#mongodb://username:password@localhost:27017/diyfeed#$MONGO_URI#g" backend/.env
        sed -i "s/change_this_to_a_secure_random_string/$SESSION_SECRET/g" backend/.env
        
        print_success "Fichier backend/.env créé avec les bonnes valeurs."
    else
        print_warning "Le fichier backend/.env existe déjà. Aucune modification n'a été effectuée."
    fi
}

# Démarrer les conteneurs Docker
start_containers() {
    print_message "Démarrage des conteneurs Docker..."
    
    docker-compose up -d
    
    if [ $? -eq 0 ]; then
        print_success "Les conteneurs DIYFeed ont été démarrés avec succès."
        print_message "L'application est accessible à l'adresse: http://localhost"
    else
        print_error "Une erreur s'est produite lors du démarrage des conteneurs."
        exit 1
    fi
}

# Fonction principale
main() {
    print_message "Bienvenue dans l'assistant de configuration de DIYFeed!"
    
    check_docker
    setup_env
    start_containers
    
    print_message "Configuration terminée. Profitez de DIYFeed!"
}

# Exécuter la fonction principale
main
