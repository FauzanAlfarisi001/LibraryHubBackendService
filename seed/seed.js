const mongoose = require('mongoose');
const Buku = require('../models/Buku');
const Anggota = require('../models/Anggota');
const Peminjaman = require('../models/Peminjaman');
const Review = require('../models/Review');

const seed = async () => {
    await mongoose.connect('mongodb://localhost:27017/libraryHUB');
    console.log('Connected');

    await Promise.all([
        Buku.deleteMany({}),
        Anggota.deleteMany({}),
        Peminjaman.deleteMany({}),
        Review.deleteMany({})
    ]);
    console.log('Data lama dihapus');

    const buku = await Buku.insertMany([
        { isbn: 'B0001', judul: 'Lucunya Prabowo', pengarang: 'Ahmad Subagya', penerbit: 'Gerindra', tahun: 2023, genre: 'Sejarah', stok: 5, tags: ['prabowo', 'politik']},
        { isbn: 'B0002', judul: 'Bumi', pengarang: 'Tere Liye', penerbit: 'Gramedia', tahun: 2014, genre: 'Fiksi', stok: 3, tags: ['novel', 'petualangan']},
        { isbn: 'B0003', judul: 'Kado Terbaik', pengarang: 'J.S. Khairen', penerbit: 'Gramedia', tahun: 2022, genre: 'Lainnya', stok: 4, tags: ['novel', 'drama', 'keluarga']},
        { isbn: 'B0004', judul: 'Melangkah', pengarang: 'J.S. Khairen', penerbit: 'Grasindo', tahun: 2020, genre: 'Fiksi', stok: 2, tags: ['motivasi', 'kehidupan'] },
        { isbn: 'B0005', judul: 'Hujan', pengarang: 'Tere Liye', penerbit: 'Gramedia',  tahun: 2016, genre: 'Fiksi', stok: 6, tags: ['drama', 'romansa'] },
        { isbn: 'B0006', judul: 'Rindu', pengarang: 'Tere Liye', penerbit: 'Republika Penerbit', tahun: 2014, genre: 'Fiksi', stok: 3, tags: ['sejarah', 'drama'] },
        { isbn: 'B0007', judul: 'Pulang', pengarang: 'Tere Liye', penerbit: 'Republika Penerbit', tahun: 2015, genre: 'Lainnya', stok: 3, tags: ['petualangan', 'kehidupan'] },
    ]);
    console.log(`${buku.length} buku ditambah`); 

    const anggota = await Anggota.insertMany([
        { no_anggota: '24001', nama: 'Bowo', email: 'bwo02@email.com', no_hp: '0802020202', alamat: 'Jakarta' },
        { no_anggota: '22002', nama: 'Arkan', email: 'arkn1@email.com', no_hp: '08113045309', alamat: 'Bogor' },
        { no_anggota: '23003', nama: 'Zahra', email: 'zahra123@email.com', no_hp: '083243909', alamat: 'Madura' },
        { no_anggota: '24004', nama: 'Joko', email: 'ugjkom01@email.com', no_hp: '0813902305', alamat: 'Solo' },
        { no_anggota: '22005', nama: 'Raka', email: 'rka02@email.com', no_hp: '082222222', alamat: 'Bali' },
        { no_anggota: '23006', nama: 'Azwan', email: 'hdjk1@email.com', no_hp: '08012390495', alamat: 'Solo' },
    ]);
    console.log(`${anggota.length} anggota ditambah`);

    const hariMin  = (n) => { 
        const d = new Date(); 
        d.setDate(d.getDate() - n); 
        return d; 
    };

    const hariPlus = (n) => { 
        const d = new Date(); 
        d.setDate(d.getDate() + n); 
        
        return d; 
    };

    const peminjaman = await Peminjaman.insertMany([
        { id_buku: buku[0]._id, id_anggota: anggota[0]._id, tgl_pinjam: hariMin(10), tgl_kembali_rencana: hariMin(3),  tgl_kembali_aktual: hariMin(4), status: 'dikembalikan', denda: 0 },
        { id_buku: buku[1]._id, id_anggota: anggota[1]._id, tgl_pinjam: hariMin(8),  tgl_kembali_rencana: hariMin(1),  tgl_kembali_aktual: hariMin(2), status: 'dikembalikan', denda: 0 },
        { id_buku: buku[2]._id, id_anggota: anggota[2]._id, tgl_pinjam: hariMin(15), tgl_kembali_rencana: hariMin(8),  tgl_kembali_aktual: hariMin(5), status: 'dikembalikan', denda: 6000 },
        { id_buku: buku[3]._id, id_anggota: anggota[3]._id, tgl_pinjam: hariMin(20), tgl_kembali_rencana: hariMin(13), tgl_kembali_aktual: hariMin(8), status: 'dikembalikan', denda: 10000 },
        { id_buku: buku[4]._id, id_anggota: anggota[0]._id, tgl_pinjam: new Date(),   tgl_kembali_rencana: hariPlus(7), status: 'dipinjam' },
        { id_buku: buku[5]._id, id_anggota: anggota[1]._id, tgl_pinjam: new Date(),   tgl_kembali_rencana: hariPlus(7), status: 'dipinjam' },
        { id_buku: buku[0]._id, id_anggota: anggota[2]._id, tgl_pinjam: hariMin(12), tgl_kembali_rencana: hariMin(5),  status: 'terlambat' },
        { id_buku: buku[1]._id, id_anggota: anggota[3]._id, tgl_pinjam: hariMin(10), tgl_kembali_rencana: hariMin(3),  status: 'terlambat' },
        { id_buku: buku[2]._id, id_anggota: anggota[4]._id, tgl_pinjam: hariMin(5),  tgl_kembali_rencana: hariPlus(2), status: 'dipinjam' },
        { id_buku: buku[6]._id, id_anggota: anggota[5]._id, tgl_pinjam: hariMin(5),  tgl_kembali_rencana: hariPlus(2), status: 'dipinjam' },
        { id_buku: buku[3]._id, id_anggota: anggota[4]._id, tgl_pinjam: hariMin(9),  tgl_kembali_rencana: hariMin(2),  tgl_kembali_aktual: hariMin(3), status: 'dikembalikan', denda: 0 },
        { id_buku: buku[6]._id, id_anggota: anggota[3]._id, tgl_pinjam: hariMin(11),  tgl_kembali_rencana: hariMin(4), status: 'dipinjam' },
    ]);
    console.log(`${peminjaman.length} peminjaman ditambah`);

    await Review.insertMany([
        { id_buku: buku[0]._id, id_anggota: anggota[0]._id, rating: 5, komentar: 'Bukunya bagus.' },
        { id_buku: buku[1]._id, id_anggota: anggota[1]._id, rating: 4, komentar: 'Hebat.' },
        { id_buku: buku[2]._id, id_anggota: anggota[2]._id, rating: 5, komentar: 'Sangat membantu.' },
        { id_buku: buku[3]._id, id_anggota: anggota[3]._id, rating: 4, komentar: 'Terima kasih sudah meminjamkan.' },
        { id_buku: buku[3]._id, id_anggota: anggota[4]._id, rating: 5, komentar: 'Sangat membantu dalam mengerjakan tugas saya.' },
    ]);
    console.log('review ditambah');

    await mongoose.disconnect();
};

seed().catch((error) => {
    console.error(error);
    process.exit(1);
});