const express = require('express');
const { engine } = require('express-handlebars');
const mysql = require('mysql2');

const app = express();

app.engine('handlebars', engine());
app.set('view engine', 'handlebars');
app.set('views', './views');

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'HelLoPk',
  database: 'studentdta',
});

db.connect(err => {
  if (err) console.error(err);
  else console.log('Database connected!');
});

app.get('/', (req, res) => {
  res.render('form', {
    title: 'Add Student',
    isHome: true,
    errors: {},
    name: '',
    classRoll: '',
    department: '',
    year: '',
    semester: '',
    address: '',
  });
});

app.post('/submit', (req, res) => {
  let { name, classRoll, department, year, semester, address } = req.body;

  name = name.trim();
  classRoll = classRoll.trim();
  department = department.trim();
  year = year.trim();
  semester = semester.trim();
  address = address.trim();

  let errors = {};

  if (!name) errors.name = 'Name is required';

  if (!classRoll) {
    errors.classRoll = 'Class Roll is required';
  } else if (!/^\d+$/.test(classRoll)) {
    errors.classRoll = 'Class Roll must be numeric';
  }

  if (!department) errors.department = 'Department is required';
  if (!year) errors.year = 'Year is required';
  if (!semester) errors.semester = 'Semester is required';
  if (!address) errors.address = 'Address is required';

  if (Object.keys(errors).length > 0) {
    return res.render('form', {
      title: 'Add Student',
      isHome: true,
      errors,
      name,
      classRoll,
      department,
      year,
      semester,
      address,
    });
  }

  const sql =
    'INSERT INTO students (name, classRoll, department, year, semester, address) VALUES (?, ?, ?, ?, ?, ?)';

  db.query(sql, [name, classRoll, department, year, semester, address], err => {
    if (err) return res.send('Database error');
    res.redirect('/students');
  });
});

app.get('/students', (req, res) => {
  db.query('SELECT * FROM students', (err, results) => {
    if (err) return res.send('Database error');

    res.render('students', {
      title: 'Student List',
      isStudents: true,
      students: results,
    });
  });
});

app.get('/delete/:id', (req, res) => {
  const { id } = req.params;

  db.query('DELETE FROM students WHERE id=?', [id], err => {
    if (err) return res.send('Delete error');
    res.redirect('/students');
  });
});

app.get('/edit/:id', (req, res) => {
  const { id } = req.params;

  db.query('SELECT * FROM students WHERE id=?', [id], (err, result) => {
    if (err) return res.send('Database error');

    const student = result[0];

    res.render('edit', {
      title: 'Edit Student',
      student,
      errors: {},
    });
  });
});

app.post('/update/:id', (req, res) => {
  const { id } = req.params;
  let { name, classRoll, department, year, semester, address } = req.body;

  name = name.trim();
  classRoll = classRoll.trim();
  department = department.trim();
  year = year.trim();
  semester = semester.trim();
  address = address.trim();

  let errors = {};

  if (!name) errors.name = 'Name is required';

  if (!classRoll) {
    errors.classRoll = 'Class Roll is required';
  } else if (!/^\d+$/.test(classRoll)) {
    errors.classRoll = 'Class Roll must be numeric';
  }

  if (!department) errors.department = 'Department is required';
  if (!year) errors.year = 'Year is required';
  if (!semester) errors.semester = 'Semester is required';
  if (!address) errors.address = 'Address is required';

  if (Object.keys(errors).length > 0) {
    return res.render('edit', {
      title: 'Edit Student',
      student: { id, name, classRoll, department, year, semester, address },
      errors,
    });
  }

  const sql =
    'UPDATE students SET name=?, classRoll=?, department=?, year=?, semester=?, address=? WHERE id=?';

  db.query(
    sql,
    [name, classRoll, department, year, semester, address, id],
    err => {
      if (err) return res.send('Update error');
      res.redirect('/students');
    },
  );
});

app.listen(3000, () => console.log('Server running on http://localhost:3000'));
