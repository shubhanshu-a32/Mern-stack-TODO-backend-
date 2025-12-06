const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const User = require('../models/User');

//Registration
router.post('/register', async (req, res) => {
    const {name, email, password} = req.body;
    try{
        if(!name || !email || !password) return res.status(400).json({message: 'Invalid fields'});

        const existing = await User.findOne({email});
        if(existing) return res.status(400).json({message: 'Email already in use'});

        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        const user = new User({name, email, passwordHash});

        const token = jwt.sign({id: user._id, email: user.email}, process.env.JWT_SECRET, {expiresIn: '7d'});
        res.json({token, user: {id: user._id, name: user.name, email: user.email} });
    } catch(err) {
        console.log(err);
        res.status(500).json({message: 'Server error'})
    }
});

// Login
router.post('/login', async (req, res) => {
    const {email, password} = req.body;
    try{
        if(!email || !password) return res.status(400).json({message: 'Missing fields'});

        const user = await User.findOne({email});
        if(!user) return res.status(400).json({message: 'Invalid credentials'});

        const isMatch = await bcrypt.compare(password, user.passwordHash);
        if(!isMatch) return res.status(400).json({message: 'Invalid credentials'});

        const token = jwt.sign({id: user._id, email: user.email}, process.env.JWT_SECRET, {expiresIn: '7d' });
        res.json({token, user: {id: user._id, name: user.name, email: user.email} });
    } catch(err) {
        console.log(err)
        res.status(500).json({message: 'Server error'})
    }
});

module.exports = router;