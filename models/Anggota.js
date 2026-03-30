const mongoose = require('mongoose');

const AnggotaSchema = new mongoose.Schema({
    no_anggota: { type: String, required: true, unique: true },
    nama: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    no_hp: { type: String },
    alamat: { type: String },
    status: { type: String, enum: ['aktif', 'nonaktif'], default: 'aktif'},
    poin: {type: Number, default: 0},
},
{ timestamps: true });

const Anggota = mongoose.model('Anggota', AnggotaSchema);
module.exports = Anggota;