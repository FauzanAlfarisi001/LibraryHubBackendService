const express = require('express');
const router = express.Router();
const Review = require('../models/Review');
const Peminjaman = require('../models/Peminjaman');

router.get('/', async (req, res) => {
    try {
        const data = await Review.find({})
        .populate('id_buku', 'judul pengarang')
        .populate('id_anggota', 'nama email');
        res.status(200).send(data);

    } catch (error) {
        res.status(500).send(error);
    }
});

router.post('/', async (req, res) => {
    try {
        const { id_buku, id_anggota, rating, komentar } = req.body;

        const pernahPinjam = await Peminjaman.findOne({ id_buku, id_anggota });
        
        if (!pernahPinjam)
            return res.status(403).send({ message: 'Anggota belum pernah meminjam buku ini' });

        const review = new Review({ id_buku, id_anggota, rating, komentar });
        const saved  = await review.save();
        const result = await saved.populate([
            { path: 'id_buku', select: 'judul pengarang' },
            { path: 'id_anggota', select: 'nama email' },
        ]);
        res.status(201).send(result);
    } catch (error) {
        res.status(400).send(error);
    }
});

router.put('/:id', async (req, res) => {
    try {
        const updated = await Review.findByIdAndUpdate(req.params.id, req.body, {
            new: true, runValidators: true
        }).populate('id_buku', 'judul').populate('id_anggota', 'nama');
        if (!updated) 
            return res.status(404).send({ message: 'Review not found' });

        res.status(200).send(updated);

    } catch (error) {
        res.status(400).send(error);
    }
});

router.delete('/:id', async (req, res) => {
    try {
        const deleted = await Review.findByIdAndDelete(req.params.id);
        if (!deleted) 
            return res.status(404).send({ message: 'Review not found' });
        
        res.status(200).send({ message: 'Review berhasil dihapus' });

    } catch (error) {
        res.status(500).send(error);
    }
});

module.exports = router;