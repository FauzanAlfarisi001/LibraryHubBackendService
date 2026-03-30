const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const Buku = require('../models/Buku');
const Peminjaman = require('../models/Peminjaman');
const Review = require('../models/Review');

router.get('/', async (req, res) => {
    try {
        const { genre, search, page = 1, limit = 10 } = req.query;
        const filter = {};

        if (genre)  filter.genre = genre;
        if (search) {
            filter.$or = [
                { judul: { $regex: search, $options: 'i' } },
                { pengarang: { $regex: search, $options: 'i' } },
            ];
        }

        const skip = (parseInt(page) - 1) * parseInt(limit);
        const total = await Buku.countDocuments(filter);
        const data = await Buku.find(filter).skip(skip).limit(parseInt(limit));

        res.status(200).send({ total, page: parseInt(page), limit: parseInt(limit), data });
    } catch (error) {
        res.status(500).send(error);
    }
});

router.get('/rekomendasi', async (req, res) => {
    try {
        const { id_anggota } = req.query;
        if (!id_anggota) 
            return res.status(400).send({ message: 'id_anggota harus diisi' });

        const topGenre = await Peminjaman.aggregate([
            { $match: { id_anggota: new mongoose.Types.ObjectId(id_anggota) } },
            { $lookup: { from: 'bukus', localField: 'id_buku', foreignField: '_id', as: 'buku' } },
            { $unwind: '$buku' },
            { $group: { _id: '$buku.genre', count: { $sum: 1 } } },
            { $sort: { count: -1 } },
            { $limit: 1 }
        ]);

        if (!topGenre.length) 
            return res.status(200).send({ message: 'Belum ada history peminjaman', data: [] });

        const genre = topGenre[0]._id;
        const rekomendasi = await Buku.find({ genre, tersedia: true }).limit(5);
        res.status(200).send({ genre_favorit: genre, data: rekomendasi });

    } catch (error) {
        res.status(500).send(error);
    }
});

router.get('/:id', async (req, res) => {
    try {
        const buku = await Buku.findById(req.params.id);

        if (!buku) 
            return res.status(404).send({ message: 'Buku tidak ditemukan' });

        res.status(200).send(buku);

    } catch (error) {
        res.status(500).send(error);
    }
});

router.get('/:id/review', async (req, res) => {
    try {
        const reviews = await Review.find({ id_buku: req.params.id })
        .populate('id_anggota', 'nama email no_anggota');
        res.status(200).send(reviews);

    } catch (error) {
        res.status(500).send(error);
    }
});

router.post('/', async (req, res) => {
    try {
        const buku = new Buku(req.body);
        const saved = await buku.save();
        res.status(201).send(saved);

    } catch (error) {
        res.status(400).send(error);
    }
});

router.put('/:id', async (req, res) => {
    try {
        const updated = await Buku.findByIdAndUpdate(req.params.id, req.body, {
            new: true, runValidators: true
        });
        if (!updated) 
            return res.status(404).send({ message: 'Buku tidak ditemukan' });

        res.status(200).send(updated);

    } catch (error) {
        res.status(400).send(error);
    }
});

router.delete('/:id', async (req, res) => {
    try {
        const sedangDipinjam = await Peminjaman.findOne({
            id_buku: req.params.id,
            status:  { $in: ['dipinjam', 'terlambat'] }
        });

        if (sedangDipinjam) {
            return res.status(400).send({ message: 'Buku dipinjam dan tidak bisa dihapus' });
        }

        const deleted = await Buku.findByIdAndDelete(req.params.id);

        if (!deleted) 
            return res.status(404).send({ message: 'Buku not found' });

        res.status(200).send({ message: 'Buku berhasil dihapus' });

    } catch (error) {
        res.status(500).send(error);
    }
});

module.exports = router;