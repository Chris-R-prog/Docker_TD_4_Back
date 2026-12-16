const express = require('express');
const router = express.Router();
const { createAd, getAds, deleteAd } = require('../controller/ad.controller');

router.post('/', createAd);
router.get('/', getAds);
router.delete('/:id', deleteAd);

module.exports = router;
