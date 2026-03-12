const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const app = express();
const PORT = 3000;
app.use(cors()); 
app.use(express.json()); 
app.use(express.static('public')); 

// Підключення до бази даних MySQL 
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',      
    password: '',      
    database: 'todo_db'
});

// Перевірка підключення
db.connect((err) => {
    if (err) {
        console.error('Помилка підключення до БД:', err);
        return;
    }
    console.log('Успішно підключено до бази даних MySQL');
});

// МАРШРУТИ API

// Тестовий маршрут: отримати всі завдання
app.get('/api/tasks', (req, res) => {
    db.query('SELECT * FROM tasks', (err, results) => {
        if (err) {
            res.status(500).send(err);
        } else {
            res.json(results); 
        }
    });
});

// Маршрут для додавання нового завдання
app.post('/api/tasks', (req, res) => {
    const { title, deadline } = req.body;
    
    if (!title) {
        return res.status(400).send('Назва завдання обов\'язкова');
    }
    
    const finalDeadline = deadline ? deadline : null;
    
    db.query('INSERT INTO tasks (title, deadline) VALUES (?, ?)', [title, finalDeadline], (err, results) => {
        if (err) {
            res.status(500).send(err);
        } else {
            res.status(201).json({ id: results.insertId, title, is_completed: 0, deadline: finalDeadline });
        }
    });
});
// Маршрут для видалення завдання
app.delete('/api/tasks/:id', (req, res) => {
    const { id } = req.params;
    
    db.query('DELETE FROM tasks WHERE id = ?', [id], (err, results) => {
        if (err) {
            res.status(500).send(err);
        } else {
            res.sendStatus(200);
        }
    });
});

// Маршрут для для зміни статусу або тексту
app.put('/api/tasks/:id', (req, res) => {
    const { id } = req.params;
    const { is_completed, title } = req.body;
    
    if (title !== undefined) {
        // Якщо прийшов новий текст — оновлюємо текст
        db.query('UPDATE tasks SET title = ? WHERE id = ?', [title, id], (err) => {
            if (err) return res.status(500).send(err);
            res.sendStatus(200);
        });
    } else if (is_completed !== undefined) {
        // Якщо прийшов статус — оновлюємо статус
        db.query('UPDATE tasks SET is_completed = ? WHERE id = ?', [is_completed, id], (err) => {
            if (err) return res.status(500).send(err);
            res.sendStatus(200);
        });
    } else {
        res.status(400).send('Немає даних для оновлення');
    }
});

app.listen(PORT, () => {
    console.log(`Сервер запущено http://localhost:${PORT}`);
});