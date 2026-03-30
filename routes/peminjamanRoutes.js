const express = require('express');
const router = express.Router();
const Peminjaman = require('../models/Peminjaman');
const Buku = require('../models/Buku');
const Anggota = require('../models/Anggota');

router.get('/', async (req, res) => {
    try {
        const { status, page = 1, limit = 10 } = req.query;
        const filter = {};
        if (status) filter.status = status;
        const skip = (parseInt(page) - 1) * parseInt(limit);
        const total = await Peminjaman.countDocuments(filter);
        const data = await Peminjaman.find(filter).populate('id_buku', 'judul pengarang isbn')
        .populate('id_anggota', 'nama email no_anggota').skip(skip).limit(parseInt(limit));

        res.status(200).send({ total, page: parseInt(page), limit: parseInt(limit), data });

    } catch (error) {
        res.status(500).send(error);
    }
});

router.put('/cek-terlambat', async (req, res) => {
    try {
        const now = new Date();
        const result = await Peminjaman.updateMany(
        { status: 'dipinjam', tgl_kembali_rencana: { $lt: now } },
        { $set: { status: 'terlambat' } }
        );
        res.status(200).send({ message: `${result.modifiedCount} peminjaman diupdate jadi terlambat` });

    } catch (error) {
        res.status(500).send(error);
    }
});

router.get('/:id', async (req, res) => {
    try {
        const data = await Peminjaman.findById(req.params.id)
        .populate('id_buku', 'judul pengarang isbn stok')
        .populate('id_anggota', 'nama email no_anggota poin');
        if (!data) return res.status(404).send({ message: 'Peminjaman not found' });
        res.status(200).send(data);
    } catch (error) {
        res.status(500).send(error);
    }
});

router.post('/', async (req, res) => {
    try {
        const { id_buku, id_anggota } = req.body;
        const buku = await Buku.findById(id_buku);

        if (!buku) 
            return res.status(404).send({ message: 'Buku not found' });
        if (buku.stok < 1) 
            return res.status(400).send({ message: 'Stok buku habis' });

        const anggota = await Anggota.findById(id_anggota);

        if (!anggota || anggota.status === 'nonaktif')
            return res.status(400).send({ message: 'Anggota tidak ditemukan atau nonaktif' });

        const tgl_pinjam = new Date();
        const tgl_kembali_rencana = new Date(tgl_pinjam);
        tgl_kembali_rencana.setDate(tgl_kembali_rencana.getDate() + 7);
        const peminjaman = new Peminjaman({ id_buku, id_anggota, tgl_pinjam, tgl_kembali_rencana });
        await peminjaman.save();
        buku.stok -= 1;

        if (buku.stok === 0) 
            buku.tersedia = false;
        
        await buku.save();

        const result = await peminjaman.populate([
            { path: 'id_buku', select: 'judul pengarang isbn' },
            { path: 'id_anggota', select: 'nama email no_anggota' },
        ]);

        res.status(201).send(result);

    } catch (error) {
        res.status(400).send(error);
    }
});

router.put('/:id/kembali', async (req, res) => {
    try {
        const peminjaman = await Peminjaman.findById(req.params.id);
        if (!peminjaman) 
            return res.status(404).send({ message: 'Peminjaman not found' });
        if (peminjaman.status === 'dikembalikan')
            return res.status(400).send({ message: 'Buku sudah dikembalikan' });
        
        const tgl_kembali_sebenarnya  = new Date();
        const tgl_kembali_rencana = new Date(peminjaman.tgl_kembali_rencana);

        const selisihMilidetik = tgl_kembali_sebenarnya - tgl_kembali_rencana;
        const selisihHari = Math.ceil(selisihMilidetik / (1000 * 60 * 60 * 24));
        const terlambat = selisihHari > 0;
        const denda = terlambat ? selisihHari * 2000 : 0;
        peminjaman.tgl_kembali_aktual = tgl_kembali_aktual;
        peminjaman.status = 'dikembalikan';
        peminjaman.denda = denda;
        await peminjaman.save();
        const anggota = await Anggota.findById(peminjaman.id_anggota);

        if (!terlambat) {
            anggota.poin += 10;
            await anggota.save();
        }

        const buku = await Buku.findById(peminjaman.id_buku);
        buku.stok += 1;
        buku.tersedia = true;
        await buku.save();
        res.status(200).send({
            message: terlambat ? `Terlambat ${selisihHari} hari, denda Rp${denda.toLocaleString('id-ID')}`: 'Dikembalikan tepat waktu. +10 poin',
            peminjaman,
            poin_anggota: anggota.poin,
        });

    } catch (error) {
        res.status(500).send(error);
    }
});

module.exports = router;