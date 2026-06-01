import express from 'express';
import authenticateToken from '../../middlewares/token.middlewares.js';
import { createNote, getAllNotes, getNotes, updateNote, deleteNote, adminDeleteNote } from '../../controllers/v1/notes.controllers.js';

const router = express.Router();

router.use(authenticateToken);

router.post('/createNote', createNote);
router.get('/getAllNotes', getAllNotes);
router.get('/getNotes', getNotes);
router.put('/updateNote/:id', updateNote);
router.delete('/deleteNote/:id', deleteNote);

const isAdmin = (req, res, next) => {
  if (req.user.role !== "admin") {
    return res
      .status(403)
      .json({ message: "Access denied. Admins only." });
  }
  next();
};

router.delete('/adminDeleteNote/:id', isAdmin, adminDeleteNote);
export default router;

