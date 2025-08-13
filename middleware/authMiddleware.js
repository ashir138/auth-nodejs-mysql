const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');


dotenv.config();
const JWT_SECRET = process.env.JWT_SECRET;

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
                success: false,
                err
            })
        }
        req.user = user;
        next();
    })
}

const authorizeRole = (...alowedRoles) => {
    return (req, res, next) => {
        if (!alowedRoles.includes(req.user.role)){
            return res.status(401).send({
                success: false,
                message: "Access denied!"
            })
        }
        next();
    }
}

module.exports = {authenticateToken, authorizeRole};