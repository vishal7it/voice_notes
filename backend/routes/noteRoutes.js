import express from "express";
import { getNotes, createNote, updateNote, deleteNote, summarizeNote } from "../controllers/noteController.js";

const router = express.Router();

router.get("/", getNotes);
router.post("/", createNote);
router.put("/:id", updateNote);
router.delete("/:id", deleteNote);
router.post("/:id/summarize", summarizeNote);

export default router;
