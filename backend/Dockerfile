# Dockerfile pour le backend DIYFeed
# Utilise Alpine Linux comme base pour une image légère

# Étape de construction
FROM node:18-alpine AS build

# Définir le répertoire de travail
WORKDIR /app

# Copier les fichiers de dépendances
COPY package*.json ./

# Installer les dépendances
RUN npm ci --only=production

# Étape de production
FROM node:18-alpine

# Installer les dépendances système nécessaires
RUN apk add --no-cache tini

# Créer un utilisateur non-root pour des raisons de sécurité
RUN addgroup -S appgroup && adduser -S appuser -G appgroup

# Définir le répertoire de travail
WORKDIR /app

# Copier les dépendances de l'étape de construction
COPY --from=build /app/node_modules ./node_modules
COPY --chown=appuser:appgroup . .

# Créer le dossier uploads et donner les permissions
RUN mkdir -p uploads/stl uploads/images uploads/documents && \
    chown -R appuser:appgroup uploads

# Utiliser l'utilisateur non-root
USER appuser

# Exposer le port
EXPOSE 5000

# Utiliser tini comme point d'entrée pour une gestion correcte des signaux
ENTRYPOINT ["/sbin/tini", "--"]

# Commande par défaut
CMD ["node", "src/server.js"]
