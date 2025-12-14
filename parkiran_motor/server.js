const express = require('express');
const bodyParser = require('body-parser');
const pool = require('./db/db.config');
const cors = require('cors');

const app = express();
const port = 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.get('/', (req, res) => {
  res
    .status(200)
    .send('<h1>Server Parkiran Motor Berhasil Berjalan!</h1><p>Server Berhasil!!!</p>');
});

// CREATE: Motor masuk parkiran
app.post('/api/parkir/masuk', async (req, res) => {
  const { plat_nomor, jenis_motor } = req.body;

  try {
    const query = `
      INSERT INTO parkiran_motor (plat_nomor, jenis_motor, waktu_masuk, status)
      VALUES ($1, $2, NOW(), 'Parkir')
      RETURNING *;
    `;

    const result = await pool.query(query, [plat_nomor, jenis_motor]);

    res.status(201).json({
      message: 'Motor berhasil masuk',
      data: result.rows[0],
    });
  } catch (err) {
    console.error('Error POST /masuk:', err.message);
    res.status(500).send('Gagal memasukkan data parkir.');
  }
});

// READ: Semua motor yang masih parkir
app.get('/api/parkir/semua', async (req, res) => {
  try {
    const query = `
      SELECT *
      FROM parkiran_motor
      WHERE status = 'Parkir'
      ORDER BY waktu_masuk DESC;
    `;

    const result = await pool.query(query);

    res.status(200).json(result.rows);
  } catch (err) {
    console.error('Error GET /semua:', err.message);
    res.status(500).send('Gagal mengambil data parkir.');
  }
});

// UPDATE: Motor keluar parkiran
app.put('/api/parkir/keluar/:id', async (req, res) => {
  const id_parkir = parseInt(req.params.id, 10);

  try {
    const query = `
      UPDATE parkiran_motor
      SET status = 'Keluar', waktu_keluar = NOW()
      WHERE id_parkir = $1 AND status = 'Parkir'
      RETURNING *;
    `;

    const result = await pool.query(query, [id_parkir]);

    if (result.rowCount === 0) {
      return res
        .status(404)
        .send('ID parkir tidak ditemukan atau motor sudah keluar.');
    }

    res.status(200).json({
      message: 'Motor berhasil keluar',
      data: result.rows[0],
    });
  } catch (err) {
    console.error('Error PUT /keluar:', err.message);
    res.status(500).send('Gagal mencatat motor keluar.');
  }
});

// DELETE: Hapus data parkir
app.delete('/api/parkir/:id', async (req, res) => {
  const id_parkir = parseInt(req.params.id, 10);

  try {
    const query = `
      DELETE FROM parkiran_motor
      WHERE id_parkir = $1;
    `;

    const result = await pool.query(query, [id_parkir]);

    if (result.rowCount === 0) {
      return res.status(404).send('ID parkir tidak ditemukan.');
    }

    res.status(200).send(`Data ID ${id_parkir} berhasil dihapus.`);
  } catch (err) {
    console.error('Error DELETE /:id:', err.message);
    res.status(500).send('Gagal menghapus data parkir.');
  }
});

// READ: Riwayat semua motor masuk & keluar
app.get('/api/parkir/riwayat', async (req, res) => {
  try {
    const query = `
      SELECT *
      FROM parkiran_motor
      ORDER BY waktu_masuk DESC;
    `;

    const result = await pool.query(query);

    res.status(200).json(result.rows);
  } catch (err) {
    console.error('Error GET /riwayat:', err.message);
    res.status(500).send('Gagal mengambil data riwayat parkir.');
  }
});

// UPDATE: Koreksi plat nomor motor yang masih parkir
app.put('/api/parkir/koreksi/:id', async (req, res) => {
  const id_parkir = parseInt(req.params.id, 10);
  const { plat_nomor_baru } = req.body;

  try {
    const query = `
      UPDATE parkiran_motor
      SET plat_nomor = $1
      WHERE id_parkir = $2 AND status = 'Parkir'
      RETURNING *;
    `;

    const result = await pool.query(query, [plat_nomor_baru, id_parkir]);

    if (result.rowCount === 0) {
      return res
        .status(404)
        .send('ID parkir tidak ditemukan atau motor sudah keluar.');
    }

    res.status(200).json({
      message: `Plat nomor untuk ID ${id_parkir} berhasil diperbarui.`,
      data: result.rows[0],
    });
  } catch (err) {
    console.error('Error PUT /koreksi:', err.message);
    res.status(500).send('Gagal mengoreksi data plat nomor.');
  }
});

app.listen(port, () => {
  console.log(`Server berjalan di http://localhost:${port}`);
});
