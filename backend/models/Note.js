import mongoose from "mongoose";

const noteSchema = new mongoose.Schema({
    audioUrl: String,
    transcript: String,
    summary: String,
}, { timestamps: true });

export default mongoose.model("Note", noteSchema);
