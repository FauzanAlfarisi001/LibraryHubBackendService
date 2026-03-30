const express = require('express');
const router = express.Router();
const Anggota = require('../models/Anggota');
const Peminjaman = require('../models/Peminjaman');

router.get('/', async (req, res) => {
    try {
        const data = await Anggota.find({});
        res.status(200).send(data);

    } catch (error) {
        res.status(500).send(error);
    }
});

router.get('/:id', async (req, res) => {
    try {
        const anggota = await Anggota.findById(req.params.id);

        if (!anggota) 
            return res.status(404).send({ message: 'Anggota not found' });

        res.status(200).send(anggota);

    } catch (error) {
        res.status(500).send(error);
    }
});

router.get('/:id/riwayat', async (req, res) => {
    try {
        const riwayat = await Peminjaman.find({ id_anggota: req.params.id }).populate('id_buku', 'judul pengarang isbn genre');
        res.status(200).send(riwayat);

    } catch (error) {
        res.status(500).send(error);
    }
});

router.post('/', async (req, res) => {
    try {
        const anggota = new Anggota(req.body);
        const saved   = await anggota.save();
        res.status(201).send(saved);

    } catch (error) {
        res.status(400).send(error);
    }
});

router.put('/:id', async (req, res) => {
    try {
        const updated = await Anggota.findByIdAndUpdate(req.params.id, req.body, {
            new: true, runValidators: true
        });

        if (!updated) 
            return res.status(404).send({ message: 'Anggota not found' });
        
        res.status(200).send(updated);

    } catch (error) {
        res.status(400).send(error);
    }
});

router.delete('/:id', async (req, res) => {
    try {
        const updated = await Anggota.findByIdAndUpdate(
            req.params.id,
            { status: 'nonaktif' },
            { new: true }
        );

        if (!updated) 
            return res.status(404).send({ message: 'Anggota not found' });

        res.status(200).send({ message: 'Anggota dinonaktifkan', data: updated });

    } catch (error) {
        res.status(500).send(error);
    }
});

module.exports = router;