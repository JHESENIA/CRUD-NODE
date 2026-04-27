const express = require('express');
const mysql = require('mysql2');
const app = express();

app.use(express.json());

// --- 1. CONEXIÓN ---
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'ingeducacorp_db' 
});

db.connect(err => {
  if (err) throw err;
  console.log('✅ Sistema Profesional Ingeducacorp Online');
});

// --- 2. API ---
app.get('/api/docentes', (req, res) => {
  db.query('SELECT * FROM docentes ORDER BY id_docente DESC', (err, results) => {
    res.json(results);
  });
});

app.post('/api/docentes', (req, res) => {
  const { nombre, especialidad, email } = req.body;
  db.query('INSERT INTO docentes (nombre, especialidad, email) VALUES (?, ?, ?)', [nombre, especialidad, email], () => res.send('ok'));
});

app.put('/api/docentes/:id', (req, res) => {
  const { nombre, especialidad, email } = req.body;
  db.query('UPDATE docentes SET nombre=?, especialidad=?, email=? WHERE id_docente=?', [nombre, especialidad, email, req.params.id], () => res.send('ok'));
});

app.delete('/api/docentes/:id', (req, res) => {
  db.query('DELETE FROM docentes WHERE id_docente = ?', [req.params.id], () => res.send('ok'));
});

// --- 3. INTERFAZ PROFESIONAL ---
app.get('/', (req, res) => {
  res.send(`
  <!DOCTYPE html>
  <html lang="es">
  <head>
    <meta charset="UTF-8">
    <title>SGA - Ingeducacorp</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <script src="https://cdn.jsdelivr.net/npm/sweetalert2@11"></script>
    <style>
      :root { --primary: #FF2D20; --sidebar: #1a202c; }
      body { background-color: #f7fafc; font-family: 'Inter', sans-serif; display: flex; min-height: 100vh; margin: 0; }
      
      /* Sidebar */
      .sidebar { width: 260px; background: var(--sidebar); color: white; padding: 20px; }
      .main-content { flex: 1; padding: 40px; }
      
      /* Cards */
      .card { border: none; border-radius: 12px; box-shadow: 0 4px 6px rgba(0,0,0,0.05); }
      .stat-card { background: white; padding: 20px; border-radius: 12px; border-left: 5px solid var(--primary); }
      
      .btn-primary { background: var(--primary); border: none; padding: 10px 20px; border-radius: 8px; font-weight: 600; }
      .btn-primary:hover { background: #e0261d; }
      
      .table thead { background: #edf2f7; }
      .search-input { border-radius: 10px; border: 1px solid #e2e8f0; padding: 10px 15px; }
    </style>
  </head>
  <body>
    <div class="sidebar">
      <h4 class="fw-bold mb-5 text-center">INGEDUCA</h4>
      <p class="text-secondary small uppercase">Módulos</p>
      <nav class="nav flex-column">
        <a class="nav-link text-white fw-bold mb-2" href="#">📊 Dashboard</a>
        <a class="nav-link text-secondary mb-2" href="#">👨‍🏫 Docentes</a>
        <a class="nav-link text-secondary mb-2" href="#">📚 Cursos</a>
        <a class="nav-link text-secondary mb-2" href="#"> Alumnoss</a>
      </nav>
    </div>

    <div class="main-content">
      <div class="d-flex justify-content-between align-items-center mb-4">
        <h2 class="fw-bold">Gestión Académica</h2>
        <input type="text" id="buscador" class="form-control w-25 search-input" placeholder="🔍 Buscar docente..." onkeyup="buscar()">
      </div>

      <div class="row mb-4">
        <div class="col-md-4">
            <div class="stat-card">
                <h6 class="text-muted">Total Docentes</h6>
                <h2 id="totalCount" class="fw-bold m-0">0</h2>
            </div>
        </div>
      </div>

      <div class="row">
        <div class="col-md-4">
          <div class="card p-4">
            <h5 class="fw-bold mb-3" id="formTitle">Nuevo Docente</h5>
            <input type="hidden" id="docId">
            <input type="text" id="nombre" class="form-control mb-3" placeholder="Nombre">
            <input type="text" id="especialidad" class="form-control mb-3" placeholder="Especialidad">
            <input type="email" id="email" class="form-control mb-4" placeholder="Email">
            <button class="btn btn-primary w-100" onclick="guardar()">💾 Guardar Cambios</button>
          </div>
        </div>

        <div class="col-md-8">
          <div class="card p-4">
            <table class="table align-middle">
              <thead>
                <tr>
                  <th>Docente</th>
                  <th>Especialidad</th>
                  <th class="text-end">Acciones</th>
                </tr>
              </thead>
              <tbody id="tablaDocentes"></tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <script>
      let docentes = [];

      async function cargar() {
        const res = await fetch('/api/docentes');
        docentes = await res.json();
        document.getElementById('totalCount').innerText = docentes.length;
        render(docentes);
      }

      function render(data) {
        document.getElementById('tablaDocentes').innerHTML = data.map(d => \`
          <tr>
            <td>
                <div class="fw-bold">\${d.nombre}</div>
                <small class="text-muted">\${d.email}</small>
            </td>
            <td><span class="badge bg-light text-danger">\${d.especialidad}</span></td>
            <td class="text-end">
              <button class="btn btn-sm btn-light border" onclick="editar(\${JSON.stringify(d).replace(/"/g, '&quot;')})">✏️</button>
              <button class="btn btn-sm btn-outline-danger" onclick="eliminar(\${d.id_docente})">🗑️</button>
            </td>
          </tr>
        \`).join('');
      }

      function buscar() {
        const txt = document.getElementById('buscador').value.toLowerCase();
        render(docentes.filter(d => d.nombre.toLowerCase().includes(txt)));
      }

      async function guardar() {
        const id = document.getElementById('docId').value;
        const body = {
          nombre: document.getElementById('nombre').value,
          especialidad: document.getElementById('especialidad').value,
          email: document.getElementById('email').value
        };

        await fetch(id ? '/api/docentes/'+id : '/api/docentes', {
          method: id ? 'PUT' : 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify(body)
        });

        Swal.fire('¡Éxito!', 'Operación completada', 'success');
        limpiar();
        cargar();
      }

      async function eliminar(id) {
        const result = await Swal.fire({
          title: '¿Estás seguro?',
          text: "No podrás revertir esto",
          icon: 'warning',
          showCancelButton: true,
          confirmButtonColor: '#FF2D20',
          confirmButtonText: 'Sí, eliminar'
        });

        if (result.isConfirmed) {
          await fetch('/api/docentes/'+id, { method: 'DELETE' });
          cargar();
        }
      }

      function editar(d) {
        document.getElementById('docId').value = d.id_docente;
        document.getElementById('nombre').value = d.nombre;
        document.getElementById('especialidad').value = d.especialidad;
        document.getElementById('email').value = d.email;
        document.getElementById('formTitle').innerText = "Editar Docente";
      }

      function limpiar() {
        document.getElementById('docId').value = "";
        document.getElementById('nombre').value = "";
        document.getElementById('especialidad').value = "";
        document.getElementById('email').value = "";
        document.getElementById('formTitle').innerText = "Nuevo Docente";
      }

      window.onload = cargar;
    </script>
  </body>
  </html>
  `);
});

app.listen(3000, () => console.log('🚀 Dashboard Pro en http://localhost:3000'));