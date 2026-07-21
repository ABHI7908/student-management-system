// routes/studentRoutes.js
// -----------------------------------------------------------------------
// Rule: routes ONLY map an HTTP verb + path to a controller function.
// No logic, no SQL - just wiring. Keep this file boring on purpose.

const express = require('express');
const router = express.Router();
const studentController = require('../controllers/studentController');

router.get('/dashboard', studentController.getDashboard);

// IMPORTANT: /search must be registered BEFORE /:id, otherwise Express
// would treat "search" as an :id value.
router.get('/students/search', studentController.searchStudents);

router.get('/students', studentController.getAllStudents);
router.get('/students/:id', studentController.getStudent);
router.post('/students', studentController.createStudent);
router.put('/students/:id', studentController.updateStudent);
router.delete('/students/:id', studentController.deleteStudent);

module.exports = router;
