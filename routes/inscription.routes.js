const express = require('express');
const router = express.Router();
const ctrl = require('../controller/inscription.controller');

// S'inscrire à une annonce
router.post('/ads/:id/register', ctrl.registerToAd);
// Voir les inscrits à une annonce (créateur uniquement)
router.get('/ads/:id/registrations', ctrl.getRegistrations);
// Voir toutes ses annonces avec inscrits
router.get('/my-ads', ctrl.getMyAdsWithRegistrations);

module.exports = router;
