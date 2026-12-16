const prisma = require('../prisma/prismaClient');

exports.getProfile = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      select: { id: true, nom: true, prenom: true, email: true, niveau: true },
    });
    if (!user) return res.status(401).json({ message: 'Session invalide.' });
    res.json(user);
  } catch {
    res.status(500).json({ message: 'La vérification de la session a échoué.' });
  }
};
