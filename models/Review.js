const mongoose = require('mongoose');

const ReviewSchema = new mongoose.Schema({
    id_buku: { type: mongoose.Schema.Types.ObjectId, ref: 'Buku', required: true},
    id_anggota: { type: mongoose.Schema.Types.ObjectId, ref: 'Anggota', required: true},
    rating: { type: Number, min: 1, max: 5, required: true },
    komentar: { type: String },
},
{ timestamps: true });

const Review = mongoose.model('Review', ReviewSchema);
module.exports = Review;