/**
 * Routes de santé
 * Fournit des endpoints pour vérifier l'état de l'application
 */

const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const { createClient } = require('redis');

/**
 * Vérifier l'état de santé de l'application
 * @route GET /api/health
 * @returns {Object} État de santé de l'application
 */
router.get('/', async (req, res) => {
  try {
    // Vérifier la connexion à MongoDB
    const mongoStatus = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
    
    // Vérifier la connexion à Redis (si utilisé)
    let redisStatus = 'unknown';
    try {
      const redisClient = createClient({
        url: process.env.REDIS_URL
      });
      await redisClient.connect();
      await redisClient.ping();
      redisStatus = 'connected';
      await redisClient.disconnect();
    } catch (error) {
      redisStatus = 'disconnected';
    }
    
    res.status(200).json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      services: {
        mongodb: mongoStatus,
        redis: redisStatus
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

module.exports = router;
