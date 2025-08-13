const express = require('express');
const sequelize = require ('./config/db');
const authRoutes = require('./routes/auth');

const app = express();
app.use(express.json());


app.use('/api/v1/auth', authRoutes);
app.use('/', (req, res) => {
    res.send(`<h1>Running</h1>`)
})



sequelize.sync({alter: true})
  .then(() => {
    app.listen(8080, () => {
      console.log('Server running at http://localhost:8080');
    });
  })
  .catch(err => {
    console.error('Failed to sync database:', err);
});
