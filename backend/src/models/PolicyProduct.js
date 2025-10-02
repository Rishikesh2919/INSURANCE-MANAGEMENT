const mongoose = require('mongoose');
const PolicyProductSchema = new mongoose.Schema({
    code: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    premium: { type: Number, required: true },
    termMonths: { type: Number, required: true },
    minSumInsured: { type: Number, required: true },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('PolicyProduct', PolicyProductSchema);