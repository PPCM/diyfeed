/**
 * Routes pour la gestion des boutiques
 */

const express = require('express');
const router = express.Router();
const storeController = require('../controllers/store.controller');
const { protect, restrictTo } = require('../middlewares/auth.middleware');
const fileUpload = require('../middlewares/fileUpload.middleware');

// Routes publiques
router.get('/', storeController.getAllStores);
router.get('/:idOrSlug', storeController.getStore);

// Routes protégées (nécessitant une authentification)
router.use(protect);

// Routes pour les vendeurs et administrateurs
router.get('/user/mystores', storeController.getMyStores);
router.post(
  '/',
  restrictTo('vendor', 'admin'),
  fileUpload.fields([
    { name: 'logo', maxCount: 1 },
    { name: 'coverImage', maxCount: 1 }
  ]),
  storeController.createStore
);

// Routes nécessitant l'accès à une boutique spécifique
router.put(
  '/:id',
  fileUpload.fields([
    { name: 'logo', maxCount: 1 },
    { name: 'coverImage', maxCount: 1 }
  ]),
  storeController.updateStore
);
router.delete('/:id', storeController.deleteStore);

// Routes réservées aux administrateurs
router.patch(
  '/:id/verify',
  restrictTo('admin'),
  storeController.verifyStore
);

module.exports = router;
