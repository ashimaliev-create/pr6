const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const router = express.Router();


router.post('/register', async (req, res) => {
    try {
        const { username, password, role } = req.body;

        
        const candidate = await User.findOne({ username });
        if (candidate) {
            return res.status(400).json({ message: 'Пользователь с таким именем уже существует' });
        }

        
        const hashPassword = await bcrypt.hash(password, 7);
        
        
        const userRole = role ? role : "USER";

        const user = new User({ username, password: hashPassword, roles: [userRole] });
        await user.save();
        
        return res.json({ message: 'Пользователь успешно зарегистрирован' });
    } catch (e) {
        console.log(e);
        res.status(400).json({ message: 'Ошибка регистрации' });
    }
});


router.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        
        
        const user = await User.findOne({ username });
        if (!user) {
            return res.status(400).json({ message: `Пользователь ${username} не найден` });
        }

        
        const validPassword = bcrypt.compareSync(password, user.password);
        if (!validPassword) {
            return res.status(400).json({ message: 'Введен неверный пароль' });
        }

        
        const token = jwt.sign(
            { id: user._id, roles: user.roles },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        return res.json({ token });
    } catch (e) {
        console.log(e);
        res.status(400).json({ message: 'Ошибка при авторизации' });
    }
});

module.exports = router;