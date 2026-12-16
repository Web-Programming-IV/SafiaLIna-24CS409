const jwt = require('jsonwebtoken');

function requireAuth(req, res, next) {
  const authorization = req.get('authorization') || '';
  const tokenMatch = authorization.match(/^Bearer\s+(.+)$/i);

  if (!tokenMatch) {
    return res.status(401).json({ success: false, message: 'A bearer token is required.' });
  }

  try {
    const payload = jwt.verify(tokenMatch[1], process.env.JWT_SECRET, {
      issuer: 'unikart-exp4',
    });
    if (typeof payload.sub !== 'string') {
      return res.status(401).json({ success: false, message: 'The access token is invalid.' });
    }
    req.authUserId = payload.sub;
    return next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      return res.status(401).json({ success: false, message: 'The access token is invalid or expired.' });
    }
    return next(error);
  }
}

module.exports = requireAuth;
