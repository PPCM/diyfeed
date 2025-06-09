// Fonction temporaire pour tester la création de boutique
const createStore = async (storeData) => {
  try {
    // Utiliser FormData pour permettre l'upload de fichiers
    const formData = new FormData();
    
    // Générer un slug à partir du nom si non fourni
    if (!storeData.slug && storeData.name) {
      storeData.slug = storeData.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
    }
    
    // Ajouter les champs texte
    Object.keys(storeData).forEach(key => {
      if (key !== 'logo' && key !== 'coverImage') {
        if (key === 'address') {
          // Gérer l'objet adresse en ajoutant chaque propriété individuellement
          if (storeData.address) {
            Object.keys(storeData.address).forEach(addrKey => {
              if (storeData.address[addrKey]) {
                formData.append(`address[${addrKey}]`, storeData.address[addrKey]);
              }
            });
          }
        } else if (Array.isArray(storeData[key])) {
          // Gérer les tableaux
          storeData[key].forEach((item, index) => {
            formData.append(`${key}[${index}]`, item);
          });
        } else if (typeof storeData[key] === 'object' && storeData[key] !== null) {
          // Gérer les autres objets
          formData.append(key, JSON.stringify(storeData[key]));
        } else {
          // Gérer les valeurs simples
          formData.append(key, storeData[key]);
        }
      }
    });
    
    // Ajouter les fichiers s'ils existent
    if (storeData.logo) {
      formData.append('logo', storeData.logo);
    }
    
    if (storeData.coverImage) {
      formData.append('coverImage', storeData.coverImage);
    }
    
    // Reste du code...
  } catch (error) {
    console.error('Erreur lors de la création de la boutique:', error);
  }
};
