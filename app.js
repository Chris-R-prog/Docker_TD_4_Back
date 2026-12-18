require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Importer les routes
const userRoutes = require('./routes/user.routes');
const authRoutes = require('./routes/auth.routes');
const adRoutes = require('./routes/ad.routes');
const inscriptionRoutes = require('./routes/inscription.routes');
const { requireAuth } = require('./middlewares/auth.middleware');

app.use('/api/auth', authRoutes);
app.use('/api', requireAuth);
app.use('/api/users', userRoutes);
app.use('/api/ads', adRoutes);
app.use('/api', inscriptionRoutes);

app.get('/', (req, res) => {
  res.send('API Rencontre Pongistes prête !');
});

if (require.main === module) {
  const secret = process.env.JWT_SECRET?.trim();
  if (!secret || secret === 'changeme') {
    throw new Error('Une valeur JWT_SECRET doit être configurée pour démarrer.');
  }
  const PORT = process.env.PORT || 4000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Serveur backend lancé sur le port ${PORT}`);
  });
}

module.exports = app;
