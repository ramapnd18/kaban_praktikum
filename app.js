const express = require('express');
const mysql = require('mysql2');
const bodyParser = require('body-parser');

const app = express();
app.set('view engine', 'ejs');
app.use(bodyParser.urlencoded({ extended: false }));

// 1. Koneksi Database MySQL
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root', // Sesuaikan dengan user MySQL kamu
    password: '', // Sesuaikan dengan password MySQL kamu
    database: 'kanban_praktikum'
});

db.connect((err) => {
    if (err) throw err;
    console.log('Database terhubung!');
});

// 2. READ - Mengambil data dan merender ke halaman utama
app.get('/', (req, res) => {
    db.query('SELECT * FROM tugas', (err, results) => {
        if (err) throw err;
        // Pisahkan data berdasarkan status untuk mempermudah render di EJS
        const todo = results.filter(t => t.status === 'To Do');
        const doing = results.filter(t => t.status === 'Doing');
        const done = results.filter(t => t.status === 'Done');
        
        res.render('index', { todo, doing, done });
    });
});

// 3. CREATE - Menambah tugas baru dengan deadline
app.post('/tambah', (req, res) => {
    // Tangkap tambahan 'deadline' dari req.body
    const { nama_tugas, pic, deadline } = req.body; 
    
    // Sesuaikan query INSERT dengan tambahan kolom dan value
    db.query('INSERT INTO tugas (nama_tugas, pic, deadline, status) VALUES (?, ?, ?, "To Do")', 
    [nama_tugas, pic, deadline], (err) => {
        if (err) throw err;
        res.redirect('/');
    });
});

// 4. UPDATE - Memindahkan status tugas
app.get('/update/:id/:status_baru', (req, res) => {
    const { id, status_baru } = req.params;
    db.query('UPDATE tugas SET status = ? WHERE id = ?', [status_baru, id], (err) => {
        if (err) throw err;
        res.redirect('/');
    });
});

// 4b. TAMPILKAN FORM EDIT - Mengambil data lama berdasarkan ID
app.get('/edit/:id', (req, res) => {
    db.query('SELECT * FROM tugas WHERE id = ?', [req.params.id], (err, results) => {
        if (err) throw err;
        
        let item = results[0];
        
        // Input type="date" di HTML butuh format YYYY-MM-DD. 
        // Kita harus ubah format tanggal dari MySQL sebelum dikirim ke form.
        if (item.deadline) {
            let d = new Date(item.deadline);
            let month = '' + (d.getMonth() + 1);
            let day = '' + d.getDate();
            let year = d.getFullYear();

            if (month.length < 2) month = '0' + month;
            if (day.length < 2) day = '0' + day;

            item.deadline_form = [year, month, day].join('-');
        }

        res.render('edit', { item });
    });
});

// 4c. PROSES UPDATE DATA - Menyimpan perubahan ke database
app.post('/edit/:id', (req, res) => {
    const { nama_tugas, pic, deadline } = req.body;
    db.query('UPDATE tugas SET nama_tugas = ?, pic = ?, deadline = ? WHERE id = ?', 
    [nama_tugas, pic, deadline, req.params.id], (err) => {
        if (err) throw err;
        res.redirect('/');
    });
});

// 5. DELETE - Menghapus tugas
app.get('/hapus/:id', (req, res) => {
    db.query('DELETE FROM tugas WHERE id = ?', [req.params.id], (err) => {
        if (err) throw err;
        res.redirect('/');
    });
});

app.listen(3000, () => {
    console.log('Server Kanban berjalan di http://localhost:3000');
});