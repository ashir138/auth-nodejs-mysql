const jwt = require('jsonwebtoken');
const JWT_SECRET = 'secret';

const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    if(!authHeader){
        return res.status(404).send({
            success: false,
            message: "Header missing!"
        })
    }
    const token = authHeader && authHeader.split(' ')[1];
    if(!token){
        return res.status(404).send({
            success: false,
            message: "Please provide tokens in header"
        })
    }
    jwt.verify(token, JWT_SECRET, (err, user) => {
        if(err){
            return res.status(403).send({
                success: failed,
                message: `Invalid Tokens: ${err}`
            })
        }
        req.user = user;
        next();
    })
}

module.exports = authenticateToken