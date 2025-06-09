#!/bin/bash

# Nettoyer les logs dans store.controller.js
echo "Nettoyage des logs dans store.controller.js"
sed -i '/console\.log/d' /home/ppcm/CascadeProjects/diyfeed/backend/src/controllers/store.controller.js
sed -i '/console\.error/d' /home/ppcm/CascadeProjects/diyfeed/backend/src/controllers/store.controller.js

# Nettoyer les logs dans fileUpload.js
echo "Nettoyage des logs dans fileUpload.js"
sed -i '/console\.log/d' /home/ppcm/CascadeProjects/diyfeed/backend/src/utils/fileUpload.js
sed -i '/console\.error/d' /home/ppcm/CascadeProjects/diyfeed/backend/src/utils/fileUpload.js

echo "Nettoyage terminé"
