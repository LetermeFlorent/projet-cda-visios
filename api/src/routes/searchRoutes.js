const express = require('express');
const v = require('../validation');
const { requireLogin, requireAdmin } = require('../session');
const searchService = require('../services/searchService');

// F10 recherche (tout utilisateur connecté) et F11 statistiques (admin).
const router = express.Router();

// Exemple : GET /api/search?q=examens
router.get('/search', requireLogin, async (req, res) => {
  const words = v.requireText(req.query.q, 'q', 200);
  res.json(await searchService.search(req.user, words, v.pageNumber(req.query.page)));
});

// Exemple : GET /api/stats?year=2026 (année en cours par défaut)
router.get('/stats', requireLogin, requireAdmin, async (req, res) => {
  const year = req.query.year ? v.requireId(req.query.year, 'year') : new Date().getFullYear();
  res.json(await searchService.stats(year));
});

module.exports = router;
