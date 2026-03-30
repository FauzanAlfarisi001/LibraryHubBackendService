const express = require('express');
const router = express.Router();
const Buku = require('../models/Buku');
const Anggota = require('../models/Anggota');
const Peminjaman = require('../models/Peminjaman');

router.get('/', async (req, res) => {
    try {
        const [totalBuku, totalAnggotaAktif, totalPeminjamanBerjalan, dendaResult, bukuTerpopuler] = await Promise.all([
            Buku.countDocuments(),
            Anggota.countDocuments({ status: 'aktif' }),
            Peminjaman.countDocuments({ status: { $in: ['dipinjam', 'terlambat'] } }),
            Peminjaman.aggregate([
                { $group: { _id: null, total: { $sum: '$denda' } } }
            ]),
            Peminjaman.aggregate([
                { $group: { _id: '$id_buku', jumlahDipinjam: { $sum: 1 } } },
                { $sort: { jumlahDipinjam: -1 } },
                { $limit: 5 },
                { $lookup: { from: 'bukus', localField: '_id', foreignField: '_id', as: 'buku' } },
                { $unwind: '$buku' },
                { $project: { judul: '$buku.judul', pengarang: '$buku.pengarang', jumlahDipinjam: 1 } }
            ])
        ]);

        res.status(200).send({
            total_buku: totalBuku,
            total_anggota_aktif: totalAnggotaAktif,
            peminjaman_berjalan: totalPeminjamanBerjalan,
            total_denda_terkumpul: dendaResult[0]?.total ?? 0,
            buku_paling_sering_dipinjam: bukuTerpopuler,
        });
    } catch (error) {
        res.status(500).send(error);
    }
});

module.exports = router;