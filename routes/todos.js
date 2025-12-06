const express = require('express');
const router = express.Router();
const Todo = require('../models/Todo');

// get all todos for user
router.get('/', async (req, res) => {
  try {
    const todos = await Todo.find({ user: req.user.id }).sort({ createdAt: -1 });
    res.json(todos);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// add todo
router.post('/', async (req, res) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ message: 'Text is required' });

    const todo = new Todo({ user: req.user.id, text });
    await todo.save();

    // emit updated todos to user's room
    const io = req.app.get('io');
    const todos = await Todo.find({ user: req.user.id }).sort({ createdAt: -1 });
    io.to(req.user.id).emit('todosUpdated', todos);

    res.json(todo);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// delete todo
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const todo = await Todo.findById(id);
    if (!todo) return res.status(404).json({ message: 'Todo not found' });
    if (String(todo.user) !== req.user.id) return res.status(403).json({ message: 'Forbidden' });

    await todo.deleteOne();

    // emit updated todos to user's room
    const io = req.app.get('io');
    const todos = await Todo.find({ user: req.user.id }).sort({ createdAt: -1 });
    io.to(req.user.id).emit('todosUpdated', todos);

    res.json({ message: 'Deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;