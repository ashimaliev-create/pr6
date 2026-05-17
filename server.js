require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const authRouter = require('./routes/auth');
const roleMiddleware = require('./middlewares/roleMiddleware');

const app = express();
app.use(express.json());


app.use('/auth', authRouter);


app.get('/admin-data', roleMiddleware(["ADMIN"]), (req, res) => {
    res.json({ message: "Секретные данные только для администратора!" });
});


app.get('/user-data', roleMiddleware(["USER", "ADMIN"]), (req, res) => {
    res.json({ message: "Данные для обычных пользователей" });
});

const start = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        app.listen(process.env.PORT, () => console.log(`Сервер запущен на порту ${process.env.PORT}`));
    } catch (e) {
        console.log(e);
    }
}

start();