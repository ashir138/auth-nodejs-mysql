const { verify } = require('jsonwebtoken');
const sequelize = require('../config/db');
const {DataTypes} = require('sequelize');

const User = sequelize.define('User', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    username: {
        type: DataTypes.STRING,
        allowNull: false, 
        validate: {len: [3, 20], notEmpty: true}
    },
    email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: {isEmail: true, notNull: {msg: 'Email is Required'}}
    },
    password: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: {len: [5, 100]}
    },
    role: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: 'user'
    }
    },{
    tableName: 'users',
    timestamps: true
    });

module.exports = User;