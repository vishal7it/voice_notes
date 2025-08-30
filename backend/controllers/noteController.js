import Note from "../models/Note.js";
import axios from "axios";

// Get all notes
export const getNotes = async (req, res) => {
    try {
        const notes = await Note.find();
        res.json(notes);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Create note
export const createNote = async (req, res) => {
    try {
        const { audioUrl, transcript } = req.body;
        const newNote = await Note.create({ audioUrl, transcript });
        res.json(newNote);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Update note
export const updateNote = async (req, res) => {
    try {
        const { id } = req.params;
        const { transcript } = req.body;
        const updated = await Note.findByIdAndUpdate(id, { transcript, summary: "" }, { new: true });
        res.json(updated);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Delete note
export const deleteNote = async (req, res) => {
    try {
        const { id } = req.params;
        await Note.findByIdAndDelete(id);
        res.json({ message: "Note deleted" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Summarize note
export const summarizeNote = async (req, res) => {
    try {
        const { id } = req.params;
        const note = await Note.findById(id);
        if (!note) return res.status(404).json({ error: "Note not found" });

        const response = await axios.post("https://api.openai.com/v1/chat/completions",
            {
                model: "gpt-3.5-turbo",
                messages: [{ role: "user", content: `Summarize this note: ${note.transcript}` }]
            },
            {
                headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}` }
            }
        );

        const summary = response.data.choices[0].message.content;
        note.summary = summary;
        await note.save();

        res.json(note);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
