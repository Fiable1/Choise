const jwt = require('jsonwebtoken');
const auth = (req, res, next) => { let token; if (req.headers.authorization?.startsWith('Bearer')) { try { token = req.headers.authorization.split(' ')[1]; req.user = jwt.verify(token, process.env.JWT_SECRET); next(); } catch (e) { res.status(401).json({ message: 'Token failed' }); } } if (!token) res.status(401).json({ message: 'No token' }); };
module.exports = auth;
