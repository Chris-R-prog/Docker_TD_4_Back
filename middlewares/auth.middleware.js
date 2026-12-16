const jwt = require('jsonwebtoken');

exports.requireAuth = (req, res, next) => {
  const token = /^Bearer\s+(\S+)$/i.exec(req.get('Authorization') ?? '')?.[1];
  if (!token) {
    return res.status(401).json({ message: 'Non authentifié' });
  }
  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch {
    return res.status(401).json({ message: 'Session invalide ou expirée.' });
  }
  if (!Number.isSafeInteger(decoded?.userId) || decoded.userId < 1 || !Number.isFinite(decoded.exp)) {
    return res.status(401).json({ message: 'Session invalide ou expirée.' });
  }

  req.userId = decoded.userId;
  next();
};
