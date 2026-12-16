const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// DELETE /api/ads/:id
exports.deleteAd = async (req, res) => {
  const adId = parseInt(req.params.id, 10);
  const userId = req.userId;
  try {
    const ad = await prisma.ad.findUnique({ where: { id: adId } });
    if (!ad) return res.status(404).json({ message: "Annonce introuvable" });
    if (ad.userId !== userId) return res.status(403).json({ message: "Non autorisé" });
    await prisma.$transaction([
      prisma.inscription.deleteMany({ where: { adId } }),
      prisma.ad.delete({ where: { id: adId } })
    ]);
    res.json({ message: "Annonce supprimée" });
  } catch (err) {
    res.status(500).json({ message: "Erreur lors de la suppression", error: err.message });
  }
};

exports.createAd = async (req, res) => {
  try {
    const { titre, adresse, places, date } = req.body ?? {};
    if (typeof titre !== 'string' || !titre.trim() ||
        typeof adresse !== 'string' || !adresse.trim() || !places || !date) {
      return res.status(400).json({ message: 'Tous les champs sont requis' });
    }
    const nombreDePlaces = typeof places === 'string' ? Number(places) : places;
    if (!Number.isInteger(nombreDePlaces) || nombreDePlaces < 1 || nombreDePlaces > 2147483647) {
      return res.status(400).json({ message: 'Le nombre de places doit être un entier positif.' });
    }
    const dateAnnonce = typeof date === 'string' ? new Date(date) : null;
    if (!dateAnnonce || Number.isNaN(dateAnnonce.getTime())) {
      return res.status(400).json({ message: 'La date est invalide.' });
    }

    // Transaction : création annonce + inscription créateur
    const result = await prisma.$transaction(async (tx) => {
      const ad = await tx.ad.create({
        data: {
          titre: titre.trim(),
          adresse: adresse.trim(),
          places: nombreDePlaces,
          date: dateAnnonce,
          userId: req.userId,
        },
      });
      await tx.inscription.create({
        data: {
          userId: req.userId,
          adId: ad.id,
        },
      });
      // Inclure user (créateur) sans le mot de passe
      const user = await tx.user.findUnique({
        where: { id: req.userId },
        select: { id: true, prenom: true, nom: true, niveau: true }
      });
      return { ...ad, user };
    });
    res.status(201).json(result);
  } catch (err) {
    console.error('Échec de la création d’une annonce', err);
    res.status(500).json({ message: 'La publication de l’annonce a échoué.' });
  }
};

exports.getAds = async (req, res) => {
  try {
    const { niveau, adresse, date } = req.query;
    const where = {};
    if (niveau) where.user = { niveau };
    if (adresse) where.adresse = { contains: adresse };
    if (date) where.date = { equals: new Date(date) };
    const ads = await prisma.ad.findMany({
      where,
      include: {
        user: { select: { id: true, prenom: true, nom: true, niveau: true } },
        _count: { select: { inscriptions: true } },
      },
      orderBy: { date: 'asc' },
    });
    // Ne renvoyer que les champs utiles côté front
    const sanitized = ads.map(ad => ({
      id: ad.id,
      titre: ad.titre,
      adresse: ad.adresse,
      latitude: ad.latitude,
      longitude: ad.longitude,
      date: ad.date,
      places: ad.places,
      placesRestantes: Math.max(0, ad.places - ad._count.inscriptions),
      user: ad.user
    }));
    res.json(sanitized);
  } catch (err) {
    res.status(500).json({ message: 'Erreur serveur', error: err.message });
  }
};
