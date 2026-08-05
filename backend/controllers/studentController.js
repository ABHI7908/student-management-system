// controllers/studentController.js
const studentModel = require('../models/studentModel');

function validateStudent(data, isUpdate = false) {
  const errors = [];
  if (!isUpdate && (!data.student_code || data.student_code.trim() === '')) {
    errors.push('Student ID is required.');
  }
  if (!isUpdate) {
    if (!data.first_name || data.first_name.trim() === '') errors.push('First Name is required.');
    if (!data.last_name || data.last_name.trim() === '') errors.push('Last Name is required.');
  }
  if (data.email && !/^\S+@\S+\.\S+$/.test(data.email)) errors.push('Email must be valid.');
  if (data.phone && !/^\d+$/.test(data.phone)) errors.push('Phone number should contain only digits.');
  if (!isUpdate && (!data.course || data.course.trim() === '')) errors.push('Course is required.');
  if (data.year && (data.year < 1 || data.year > 4)) errors.push('Year must be between 1 and 4.');
  if (data.status && !['Active', 'Inactive'].includes(data.status)) errors.push('Status must be either Active or Inactive.');
  return errors;
}

async function getDashboard(req, res) {
  res.json(await studentModel.getDashboardCounts());
}

async function getAllStudents(req, res) {
  res.json(await studentModel.getAll());
}

async function searchStudents(req, res) {
  const { id, name, course } = req.query;
  res.json(await studentModel.search({ id, name, course }));
}

async function getStudent(req, res) {
  const student = await studentModel.getById(req.params.id);
  if (!student) return res.status(404).json({ error: 'Student not found' });
  res.json(student);
}

async function createStudent(req, res) {
  const errors = validateStudent(req.body);
  if (errors.length) return res.status(400).json({ errors });

  if (await studentModel.getByCode(req.body.student_code)) {
    return res.status(400).json({ errors: ['Student ID must be unique.'] });
  }

  const id = await studentModel.create(req.body);
  res.status(201).json({ message: 'Student added', id });
}

async function updateStudent(req, res) {
  const errors = validateStudent(req.body, true);
  if (errors.length) return res.status(400).json({ errors });

  const result = await studentModel.update(req.params.id, req.body);
  if (!result) return res.status(404).json({ error: 'Student not found' });
  res.json({ message: 'Student updated' });
}

async function deleteStudent(req, res) {
  const result = await studentModel.remove(req.params.id);
  if (!result) return res.status(404).json({ error: 'Student not found' });
  res.json({ message: 'Student deleted' });
}

module.exports = {
  getDashboard, getAllStudents, searchStudents,
  getStudent, createStudent, updateStudent, deleteStudent
};