import mongoose from "mongoose";

const shortUrlSchema = new mongoose.Schema({
    full: {
        type: String,
        required: true
    },
    short: {
        type: String,
        required: true,
        unique: true
    },
    clicks: {
        type: Number,
        required: true,
        default: 0
    },
    isActive: {
        type: Boolean,
        required: true,
        default: true
    },
    expiresAt: {
        type: Date,
        default: null
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        index: true,
    }
}, { timestamps: true });

const ShortUrl = mongoose.model("ShortUrl", shortUrlSchema);

export default ShortUrl;
