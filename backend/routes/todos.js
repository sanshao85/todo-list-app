const express = require('express');
const db = require('../database');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// 所有路由都需要认证
router.use(authMiddleware);

// 获取所有 todos
router.get('/', (req, res) => {
  try {
    const todos = db.prepare(`
      SELECT * FROM todos
      WHERE user_id = ?
      ORDER BY created_at DESC
    `).all(req.user.id);

    res.json({ todos });
  } catch (error) {
    console.error('获取todos错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 创建 todo
router.post('/', (req, res) => {
  try {
    const { title, description, priority } = req.body;

    if (!title) {
      return res.status(400).json({ message: '标题不能为空' });
    }

    const result = db.prepare(`
      INSERT INTO todos (user_id, title, description, priority)
      VALUES (?, ?, ?, ?)
    `).run(req.user.id, title, description || '', priority || 'medium');

    const todo = db.prepare('SELECT * FROM todos WHERE id = ?').get(result.lastInsertRowid);

    res.status(201).json({ message: '创建成功', todo });
  } catch (error) {
    console.error('创建todo错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 更新 todo
router.put('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, completed, priority } = req.body;

    // 检查 todo 是否存在且属于当前用户
    const existingTodo = db.prepare('SELECT * FROM todos WHERE id = ? AND user_id = ?').get(id, req.user.id);
    if (!existingTodo) {
      return res.status(404).json({ message: 'Todo不存在' });
    }

    db.prepare(`
      UPDATE todos
      SET title = ?, description = ?, completed = ?, priority = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ? AND user_id = ?
    `).run(
      title ?? existingTodo.title,
      description ?? existingTodo.description,
      completed !== undefined ? (completed ? 1 : 0) : existingTodo.completed,
      priority ?? existingTodo.priority,
      id,
      req.user.id
    );

    const todo = db.prepare('SELECT * FROM todos WHERE id = ?').get(id);

    res.json({ message: '更新成功', todo });
  } catch (error) {
    console.error('更新todo错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 删除 todo
router.delete('/:id', (req, res) => {
  try {
    const { id } = req.params;

    // 检查 todo 是否存在且属于当前用户
    const existingTodo = db.prepare('SELECT * FROM todos WHERE id = ? AND user_id = ?').get(id, req.user.id);
    if (!existingTodo) {
      return res.status(404).json({ message: 'Todo不存在' });
    }

    db.prepare('DELETE FROM todos WHERE id = ? AND user_id = ?').run(id, req.user.id);

    res.json({ message: '删除成功' });
  } catch (error) {
    console.error('删除todo错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

// 切换完成状态
router.patch('/:id/toggle', (req, res) => {
  try {
    const { id } = req.params;

    const existingTodo = db.prepare('SELECT * FROM todos WHERE id = ? AND user_id = ?').get(id, req.user.id);
    if (!existingTodo) {
      return res.status(404).json({ message: 'Todo不存在' });
    }

    const newCompleted = existingTodo.completed ? 0 : 1;
    db.prepare('UPDATE todos SET completed = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(newCompleted, id);

    const todo = db.prepare('SELECT * FROM todos WHERE id = ?').get(id);

    res.json({ message: '状态已更新', todo });
  } catch (error) {
    console.error('切换状态错误:', error);
    res.status(500).json({ message: '服务器错误' });
  }
});

module.exports = router;
