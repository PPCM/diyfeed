/**
 * Page du configurateur
 * Permet aux utilisateurs de télécharger des fichiers STL et de générer des devis
 */

import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import FileUploader from '../components/file-upload/FileUploader';
import { productService, quoteService, fileService } from '../services/api.service';

/**
 * Composant de la page du configurateur
 * @returns {JSX.Element} - Composant page du configurateur
 */
const ConfiguratorPage = () => {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  
  // États pour le fichier et les options de configuration
  const [file, setFile] = useState(null);
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState('');
  const [materials, setMaterials] = useState([]);
  const [selectedMaterial, setSelectedMaterial] = useState('');
  const [finishes, setFinishes] = useState([]);
  const [selectedFinish, setSelectedFinish] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [color, setColor] = useState('#000000');
  const [specialInstructions, setSpecialInstructions] = useState('');
  
  // États pour le calcul de prix et les erreurs
  const [calculatedPrice, setCalculatedPrice] = useState(null);
  const [calculatingPrice, setCalculatingPrice] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  
  // Charger les produits au chargement de la page
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const data = await productService.getAllProducts();
        setProducts(data.products || []);
        
        // Si des produits sont disponibles, sélectionner le premier par défaut
        if (data.products && data.products.length > 0) {
          setSelectedProduct(data.products[0]._id);
          
          // Charger les matériaux pour le produit sélectionné
          if (data.products[0].materials && data.products[0].materials.length > 0) {
            setMaterials(data.products[0].materials);
            setSelectedMaterial(data.products[0].materials[0]._id);
            
            // Charger les finitions pour le matériau sélectionné
            if (data.products[0].materials[0].finishes && data.products[0].materials[0].finishes.length > 0) {
              setFinishes(data.products[0].materials[0].finishes);
              setSelectedFinish(data.products[0].materials[0].finishes[0]._id);
            }
          }
        }
      } catch (err) {
        console.error('Erreur lors du chargement des produits:', err);
        setError('Impossible de charger les produits. Veuillez réessayer.');
      }
    };
    
    // Vérifier si un fichier a été passé via l'état de location
    if (location.state && location.state.fileId) {
      fetchFileById(location.state.fileId);
    }
    
    fetchProducts();
  }, [location.state]);
  
  /**
   * Récupérer un fichier par son ID
   * @param {string} fileId - ID du fichier
   */
  const fetchFileById = async (fileId) => {
    try {
      const fileData = await fileService.getFileById(fileId);
      setFile(fileData);
    } catch (err) {
      console.error('Erreur lors du chargement du fichier:', err);
      setError('Impossible de charger le fichier spécifié.');
    }
  };
  
  /**
   * Gérer le changement de produit
   * @param {Event} e - Événement de changement
   */
  const handleProductChange = (e) => {
    const productId = e.target.value;
    setSelectedProduct(productId);
    
    // Trouver le produit sélectionné
    const product = products.find(p => p._id === productId);
    
    if (product && product.materials && product.materials.length > 0) {
      setMaterials(product.materials);
      setSelectedMaterial(product.materials[0]._id);
      
      // Mettre à jour les finitions en fonction du matériau sélectionné
      if (product.materials[0].finishes && product.materials[0].finishes.length > 0) {
        setFinishes(product.materials[0].finishes);
        setSelectedFinish(product.materials[0].finishes[0]._id);
      } else {
        setFinishes([]);
        setSelectedFinish('');
      }
    } else {
      setMaterials([]);
      setSelectedMaterial('');
      setFinishes([]);
      setSelectedFinish('');
    }
    
    // Réinitialiser le prix calculé
    setCalculatedPrice(null);
  };
  
  /**
   * Gérer le changement de matériau
   * @param {Event} e - Événement de changement
   */
  const handleMaterialChange = (e) => {
    const materialId = e.target.value;
    setSelectedMaterial(materialId);
    
    // Trouver le matériau sélectionné
    const material = materials.find(m => m._id === materialId);
    
    if (material && material.finishes && material.finishes.length > 0) {
      setFinishes(material.finishes);
      setSelectedFinish(material.finishes[0]._id);
    } else {
      setFinishes([]);
      setSelectedFinish('');
    }
    
    // Réinitialiser le prix calculé
    setCalculatedPrice(null);
  };
  
  /**
   * Gérer le changement de finition
   * @param {Event} e - Événement de changement
   */
  const handleFinishChange = (e) => {
    setSelectedFinish(e.target.value);
    
    // Réinitialiser le prix calculé
    setCalculatedPrice(null);
  };
  
  /**
   * Gérer le téléchargement de fichier réussi
   * @param {Object} uploadedFile - Fichier téléchargé
   */
  const handleFileUploaded = (uploadedFile) => {
    setFile(uploadedFile);
    setSuccess('Fichier téléchargé avec succès !');
    
    // Effacer le message de succès après 3 secondes
    setTimeout(() => {
      setSuccess(null);
    }, 3000);
    
    // Réinitialiser le prix calculé
    setCalculatedPrice(null);
  };
  
  /**
   * Gérer les erreurs de téléchargement
   * @param {string} errorMessage - Message d'erreur
   */
  const handleUploadError = (errorMessage) => {
    setError(errorMessage);
    
    // Effacer le message d'erreur après 5 secondes
    setTimeout(() => {
      setError(null);
    }, 5000);
  };
  
  /**
   * Calculer le prix
   */
  const calculatePrice = async () => {
    // Vérifier que toutes les options nécessaires sont sélectionnées
    if (!file || !selectedProduct || !selectedMaterial || !selectedFinish || quantity < 1) {
      setError('Veuillez remplir tous les champs obligatoires.');
      return;
    }
    
    try {
      setCalculatingPrice(true);
      setError(null);
      
      const params = {
        fileId: file._id,
        materialId: selectedMaterial,
        finishId: selectedFinish,
        quantity: quantity,
        color: color
      };
      
      const priceData = await productService.calculatePrice(selectedProduct, params);
      setCalculatedPrice(priceData);
    } catch (err) {
      console.error('Erreur lors du calcul du prix:', err);
      setError('Impossible de calculer le prix. Veuillez réessayer.');
    } finally {
      setCalculatingPrice(false);
    }
  };
  
  /**
   * Soumettre le devis
   */
  const submitQuote = async () => {
    if (!calculatedPrice) {
      setError('Veuillez d\'abord calculer le prix.');
      return;
    }
    
    try {
      setSubmitting(true);
      setError(null);
      
      const quoteData = {
        fileId: file._id,
        productId: selectedProduct,
        materialId: selectedMaterial,
        finishId: selectedFinish,
        quantity: quantity,
        color: color,
        specialInstructions: specialInstructions,
        totalAmount: calculatedPrice.totalPrice
      };
      
      const newQuote = await quoteService.createQuote(quoteData);
      
      // Rediriger vers la page de détails du devis
      navigate(`/dashboard/quotes/${newQuote._id}`, {
        state: { success: 'Devis créé avec succès !' }
      });
    } catch (err) {
      console.error('Erreur lors de la création du devis:', err);
      setError('Impossible de créer le devis. Veuillez réessayer.');
      setSubmitting(false);
    }
  };
  
  return (
    <div className="max-w-4xl mx-auto py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Configurateur d'impression 3D</h1>
      
      {/* Messages d'erreur et de succès */}
      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6">
          <div className="flex">
            <div className="flex-shrink-0">
              <span className="text-red-500">⚠️</span>
            </div>
            <div className="ml-3">
              <p className="text-sm text-red-700">{error}</p>
            </div>
          </div>
        </div>
      )}
      
      {success && (
        <div className="bg-green-50 border-l-4 border-green-500 p-4 mb-6">
          <div className="flex">
            <div className="flex-shrink-0">
              <span className="text-green-500">✓</span>
            </div>
            <div className="ml-3">
              <p className="text-sm text-green-700">{success}</p>
            </div>
          </div>
        </div>
      )}
      
      <div className="bg-white shadow rounded-lg overflow-hidden">
        {/* Étape 1: Téléchargement du fichier */}
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">1. Téléchargez votre fichier STL</h2>
          
          {file ? (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-800">{file.originalName || file.filename}</p>
                <p className="text-sm text-gray-600">
                  {file.size && `Taille: ${(file.size / (1024 * 1024)).toFixed(2)} Mo`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setFile(null)}
                className="text-gray-500 hover:text-gray-700"
              >
                Changer de fichier
              </button>
            </div>
          ) : (
            <FileUploader
              onFileUploaded={handleFileUploaded}
              onError={handleUploadError}
            />
          )}
        </div>
        
        {/* Étape 2: Configuration des options */}
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">2. Configurez vos options d'impression</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Sélection du produit */}
            <div>
              <label htmlFor="product" className="block text-sm font-medium text-gray-700 mb-1">
                Type de produit *
              </label>
              <select
                id="product"
                value={selectedProduct}
                onChange={handleProductChange}
                className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                required
              >
                <option value="" disabled>Sélectionnez un produit</option>
                {products.map((product) => (
                  <option key={product._id} value={product._id}>
                    {product.name}
                  </option>
                ))}
              </select>
            </div>
            
            {/* Sélection du matériau */}
            <div>
              <label htmlFor="material" className="block text-sm font-medium text-gray-700 mb-1">
                Matériau *
              </label>
              <select
                id="material"
                value={selectedMaterial}
                onChange={handleMaterialChange}
                className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                required
                disabled={materials.length === 0}
              >
                <option value="" disabled>Sélectionnez un matériau</option>
                {materials.map((material) => (
                  <option key={material._id} value={material._id}>
                    {material.name}
                  </option>
                ))}
              </select>
            </div>
            
            {/* Sélection de la finition */}
            <div>
              <label htmlFor="finish" className="block text-sm font-medium text-gray-700 mb-1">
                Finition *
              </label>
              <select
                id="finish"
                value={selectedFinish}
                onChange={handleFinishChange}
                className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                required
                disabled={finishes.length === 0}
              >
                <option value="" disabled>Sélectionnez une finition</option>
                {finishes.map((finish) => (
                  <option key={finish._id} value={finish._id}>
                    {finish.name}
                  </option>
                ))}
              </select>
            </div>
            
            {/* Sélection de la quantité */}
            <div>
              <label htmlFor="quantity" className="block text-sm font-medium text-gray-700 mb-1">
                Quantité *
              </label>
              <input
                type="number"
                id="quantity"
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                min="1"
                className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                required
              />
            </div>
            
            {/* Sélection de la couleur */}
            <div>
              <label htmlFor="color" className="block text-sm font-medium text-gray-700 mb-1">
                Couleur
              </label>
              <div className="flex items-center space-x-2">
                <input
                  type="color"
                  id="color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="h-10 w-10 border border-gray-300 rounded"
                />
                <input
                  type="text"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                />
              </div>
            </div>
            
            {/* Instructions spéciales */}
            <div className="md:col-span-2">
              <label htmlFor="instructions" className="block text-sm font-medium text-gray-700 mb-1">
                Instructions spéciales
              </label>
              <textarea
                id="instructions"
                value={specialInstructions}
                onChange={(e) => setSpecialInstructions(e.target.value)}
                rows="3"
                className="block w-full rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                placeholder="Ajoutez des instructions spéciales pour votre commande..."
              ></textarea>
            </div>
          </div>
          
          <div className="mt-6 flex justify-end">
            <button
              type="button"
              onClick={calculatePrice}
              disabled={calculatingPrice || !file || !selectedProduct || !selectedMaterial || !selectedFinish}
              className="px-4 py-2 bg-primary-600 text-white rounded-md shadow-sm hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:opacity-50"
            >
              {calculatingPrice ? 'Calcul en cours...' : 'Calculer le prix'}
            </button>
          </div>
        </div>
        
        {/* Étape 3: Résumé et soumission */}
        {calculatedPrice && (
          <div className="p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">3. Résumé de votre devis</h2>
            
            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500">Fichier</p>
                  <p className="font-medium">{file.originalName || file.filename}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Dimensions</p>
                  <p className="font-medium">
                    {calculatedPrice.dimensions ? 
                      `${calculatedPrice.dimensions.x.toFixed(2)} x ${calculatedPrice.dimensions.y.toFixed(2)} x ${calculatedPrice.dimensions.z.toFixed(2)} mm` : 
                      'Non disponible'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Volume</p>
                  <p className="font-medium">
                    {calculatedPrice.volume ? 
                      `${calculatedPrice.volume.toFixed(2)} cm³` : 
                      'Non disponible'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Poids estimé</p>
                  <p className="font-medium">
                    {calculatedPrice.weight ? 
                      `${calculatedPrice.weight.toFixed(2)} g` : 
                      'Non disponible'}
                  </p>
                </div>
              </div>
              
              <div className="mt-4 pt-4 border-t border-gray-200">
                <div className="flex justify-between items-center mb-2">
                  <p className="text-gray-600">Prix unitaire</p>
                  <p className="font-medium">{calculatedPrice.unitPrice.toFixed(2)} €</p>
                </div>
                <div className="flex justify-between items-center mb-2">
                  <p className="text-gray-600">Quantité</p>
                  <p className="font-medium">{quantity}</p>
                </div>
                {calculatedPrice.discount > 0 && (
                  <div className="flex justify-between items-center mb-2">
                    <p className="text-gray-600">Remise</p>
                    <p className="font-medium text-green-600">-{calculatedPrice.discount.toFixed(2)} €</p>
                  </div>
                )}
                <div className="flex justify-between items-center pt-2 border-t border-gray-200">
                  <p className="text-lg font-semibold">Total</p>
                  <p className="text-lg font-bold">{calculatedPrice.totalPrice.toFixed(2)} €</p>
                </div>
              </div>
            </div>
            
            <div className="flex justify-end">
              <button
                type="button"
                onClick={submitQuote}
                disabled={submitting}
                className="px-6 py-3 bg-accent-600 text-white rounded-md shadow-sm hover:bg-accent-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-accent-500 disabled:opacity-50"
              >
                {submitting ? 'Envoi en cours...' : 'Soumettre le devis'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ConfiguratorPage;
