
const mongoose = require("mongoose");

const itemSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },

    description: {
        type: String,
        required: true
    },

    category: {
        type: String,
        required: true
    },

    type: {
        type: String,
        enum: ["Lost", "Found"],
        required: true
    },

    location: {
        type: String,
        required: true
    },

    date: {
        type: Date,
        required: true
    },

    contactName: {
        type: String,
        required: true
    },

    contactEmail: {
        type: String,
        required: true
    },

    image: {
        type: String,
        default: ""
    },

    status: {
        type: String,
        enum: ["Open", "Claimed", "Returned"],
        default: "Open"
    }

}, { timestamps: true });

module.exports = mongoose.model("Item", itemSchema);
