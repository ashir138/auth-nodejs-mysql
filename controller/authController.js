const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../model/User');
const Otp = require('../model/Otp'); 
const nodemailer = require('nodemailer');
const dotenv = require('dotenv');
const crypto = require('crypto');

dotenv.config();
const JWT_SECRET = process.env.JWT_SECRET;

function generateOTP() {
    const otp = crypto.randomInt(0, 1000000).toString().padStart(6, '0');
    return otp;
}

function sendotp(email, otp) {
    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.user,
            pass: process.env.pass
        }
    });

    const mailOptions = {
        from: process.env.user,
        to: email,
        subject: 'OTP - NodeJS Auth',
        text: `Hello,\n\nYour OTP is: ${otp}.`
    };
    
    transporter.sendMail(mailOptions, (err, info) => {
        if (err) console.log('Error: ', err);
        else console.log('Email Sent: ', info.response);
    });
}

async function saveOtp(email, otp, type) {
    await Otp.create({
        email,
        otp,
        type,
        expiresAt: new Date(Date.now() + 5 * 60 * 1000) //the otp will expire in 5 minutes
    });
}

const Signup = async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) {
            return res.status(404).send({
                success: false,
                message: "Please provide all fields"
            });
        }

        const user = await User.findOne({ where: { email } });
        if (user) {
            return res.status(409).send({
                success: false,
                message: "Email already exist, Kindly Go for Login!"
            });
        }

        const otp = generateOTP();
        await saveOtp(email, otp, 'signup');
        sendotp(email, otp);

        res.status(201).send({
            success: true,
            message: `An otp is sent to your email: ${email}`
        });

    } catch (err) {
        res.status(500).send({
            success: false,
            message: `Internal Server Error: ${err}`
        });
    }
};

const verifyOtp = async (req, res) => {
    try {
        const { email, userotp, username, password } = req.body;
        if (!email || !userotp || !username || !password) {
            return res.status(400).send({
                success: false,
                message: "Please provide all fields"
            });
        }

        const storedData = await Otp.findOne({
            where: { email, type: 'signup' },
            order: [['createdAt', 'DESC']]
        });

        if (!storedData) {
            return res.status(400).send({
                success: false,
                message: `No OTP found against ${email}`
            });
        }

        if (new Date() > storedData.expiresAt) {
            await storedData.destroy();
            return res.status(400).send({
                success: false,
                message: "OTP expired!"
            });
        }

        if (String(userotp).trim() !== String(storedData.otp)) {
            await storedData.destroy();
            return res.status(404).send({
                success: false,
                message: "Invalid OTP!"
            });
        }

        await storedData.destroy();

        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = await User.create({
            username,
            email,
            password: hashedPassword
        });

        res.status(201).send({
            success: true,
            message: `User ${username} created Successfully`
        });

    } catch (err) {
        if (err.name === 'SequelizeValidationError' || err.name === 'SequelizeUniqueConstraintError') {
            const errors = err.errors.map(e => ({ field: e.path, message: e.message }));
            return res.status(400).send({
                success: false,
                errors
            });
        }
        return res.status(500).send({
            success: false,
            message: "Internal Server Error!"
        });
    }
};

const Login = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(404).send({
                success: false,
                message: "Please provide all fields"
            });
        }

        const user = await User.findOne({ where: { email } });
        if (!user) {
            return res.status(404).send({
                success: false,
                message: "Email does not exist please Signup first"
            });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(404).send({
                success: false,
                message: "Invalid Password!"
            });
        }

        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role },
            JWT_SECRET,
            { expiresIn: process.env.TOKEN_EXPIRES_TIME }
        );

        res.status(201).send({
            success: true,
            message: `Login Successfull`,
            token
        });

    } catch (err) {
        res.status(500).send({
            success: false,
            message: `Internal Server Error: ${err}`
        });
    }
};

const forgetPassword = async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) {
            return res.status(404).send({
                success: false,
                message: "Please provide all fields"
            });
        }

        const user = await User.findOne({ where: { email } });
        if (!user) {
            return res.status(404).send({
                success: false,
                message: "Email does not Exist, Go for Signup"
            });
        }

        const otp = generateOTP();
        await saveOtp(email, otp, 'forget');
        sendotp(email, otp);

        res.status(201).send({
            success: true,
            message: `An otp is sent to your email: ${email}`
        });

    } catch (err) {
        res.status(500).send({
            success: false,
            message: `Internal Server Error: ${err}`
        });
    }
};

const verifyPasswordOtp = async (req, res) => {
    try {
        const { email, userotp, password, confirmPassword } = req.body;
        if (!email || !userotp || !password || !confirmPassword) {
            return res.status(400).send({
                success: false,
                message: "Please provide all fields"
            });
        }

        const storedData = await Otp.findOne({
            where: { email, type: 'forget' },
            order: [['createdAt', 'DESC']]
        });

        if (!storedData) {
            return res.status(400).send({
                success: false,
                message: `No OTP found against ${email}`
            });
        }

        if (new Date() > storedData.expiresAt) {
            await storedData.destroy();
            return res.status(400).send({
                success: false,
                message: "OTP expired!"
            });
        }

        if (String(userotp).trim() !== String(storedData.otp)) {
            await storedData.destroy();
            return res.status(404).send({
                success: false,
                message: "Invalid OTP!"
            });
        }

        if (String(password) !== String(confirmPassword)) {
            return res.status(400).send({
                success: false,
                message: "Password and Confirm Password are not Matched!"
            });
        }

        await storedData.destroy();

        const hashedPassword = await bcrypt.hash(password, 10);
        await User.update(
            { password: hashedPassword },
            { where: { email } }
        );

        res.status(201).send({
            success: true,
            message: `Password Changed Successfully!`
        });

    } catch (err) {
        return res.status(500).send({
            success: false,
            message: "Internal Server Error!"
        });
    }
};

const profile = async (req, res) => {
    const userId = req.user.id;
    const user = await User.findOne({
        where: { id: userId }
    });
    if(req.user.role == 'admin'){
        res.status(201).send({
            success: true,
            message: `Welcome to Admin Panel`,
            user
        });
    }
    res.status(201).send({
        success: true,
        message: `Welcome to User Panel`,
        user
    });
};

module.exports = { Signup, Login, verifyOtp, forgetPassword, verifyPasswordOtp, profile};
