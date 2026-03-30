const express = require('express');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const anggotaRoutes = require('./routes/anggotaRoutes')
const bukuRoutes = require('./routes/bukuRoutes');
const peminjamanRoutes = require('./routes/peminjamanRoutes')
const reviewRoutes = require('./routes/reviewRoutes')
const statistikRoutes = require('./routes/statistikRoutes')
const logger = require('./middleware/logger')
const app = express();
const port = process.env.PORT || 4000;

app.use(bodyParser.json());
app.use(logger);
app.use('/anggota', anggotaRoutes);
app.use('/buku', bukuRoutes);
app.use('/pinjam', peminjamanRoutes);
app.use('/review', reviewRoutes);
app.use('/statistik', statistikRoutes);

mongoose.connect('mongodb://localhost:27017/libraryHUB')
.then(() => {
    console.log('Connected to MongoDB');
    
    app.listen(port, () => {
        console.log(`Server running on port ${port}`);
    });
}).catch((error) => {
    console.error('Error connecting to MongoDB:', error);
});
