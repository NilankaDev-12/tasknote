import Note from "../../models/v1/notes.model.js";
import { STATUS_CODES } from "../../utils/statuscode.js";

const createNote = async (req, res) => {
  try {
    const { title, content } = req.body;
    const userId = req.user.userId;

    const newNote = new Note({
      title,
      content,
      user: userId,
    });
    await newNote.save();
    res
      .status(STATUS_CODES.CREATED)
      .json({ message: "Note created successfully", note: newNote });
  } catch (error) {
    console.error(error);
    res
      .status(STATUS_CODES.INTERNAL_SERVER_ERROR)
      .json({ message: "Server error" });
  }
};

const getAllNotes = async (req, res) => {
  try {
    const notes = await Note.find();
    res.status(STATUS_CODES.OK).json({ notes });
  } catch (error) {
    console.error(error);
    res
      .status(STATUS_CODES.INTERNAL_SERVER_ERROR)
      .json({ message: "Server error" });
  }   
};

const getNotes = async (req, res) => {
  try {
    const userId = req.user.userId;
    const notes = await Note.find({ user: userId });
    res.status(STATUS_CODES.OK).json({ notes });
  } catch (error) {
    console.error(error);
    res
      .status(STATUS_CODES.INTERNAL_SERVER_ERROR)
      .json({ message: "Server error" });
  }
};

const updateNote = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content } = req.body;
    const userId = req.user.userId;

    const note = await Note.findOne({ _id: id, user: userId });
    if (!note) {
      return res
        .status(STATUS_CODES.NOT_FOUND)
        .json({ message: "Note not found" });
    }

    note.title = title;
    note.content = content;
    await note.save();

    res
      .status(STATUS_CODES.OK)
      .json({ message: "Note updated successfully", note });
  } catch (error) {
    console.error(error);
    res
      .status(STATUS_CODES.INTERNAL_SERVER_ERROR)
      .json({ message: "Server error" });
  }
};

const deleteNote = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    const note = await Note.findOne({ _id: id, user: userId });
    if (!note) {
      return res
        .status(STATUS_CODES.NOT_FOUND)
        .json({ message: "Note not found" });
    }

    await note.deleteOne();
    res.status(STATUS_CODES.OK).json({ message: "Note deleted successfully" });
  } catch (error) {
    console.error(error);
    res
      .status(STATUS_CODES.INTERNAL_SERVER_ERROR)
      .json({ message: "Server error" });
  }
};


// Admin exclusive :

const adminDeleteNote = async (req, res) => {
    try {
        const { id } = req.params;
        const note = await Note.findById(id);
        if (!note) {
            return res.status(STATUS_CODES.NOT_FOUND).json({ message: "Note not found" });
        }
        await note.deleteOne();
        res.status(STATUS_CODES.OK).json({ message: "Note deleted successfully" });
    } catch (error) {
        console.error(error);
        res.status(STATUS_CODES.INTERNAL_SERVER_ERROR).json({ message: "Server error" });
    }
};

export { createNote, getAllNotes, getNotes, updateNote, deleteNote, adminDeleteNote };
