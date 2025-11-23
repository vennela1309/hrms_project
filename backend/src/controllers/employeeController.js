// src/controllers/employeeController.js
const { Employee, Log, Team, EmployeeTeam } = require('../models');

async function listEmployees(req, res) {
  try {
    const orgId = req.user.orgId;
    const employees = await Employee.findAll({
      where: { organisation_id: orgId },
      include: [{ model: Team, through: { attributes: [] } }],
    });
    res.json(employees);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

async function getEmployee(req, res) {
  try {
    const orgId = req.user.orgId;
    const { id } = req.params;
    const employee = await Employee.findOne({
      where: { id, organisation_id: orgId },
      include: [{ model: Team, through: { attributes: [] } }],
    });
    if (!employee) return res.status(404).json({ message: 'Employee not found' });
    res.json(employee);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

async function createEmployee(req, res) {
  try {
    const { first_name, last_name, email, phone } = req.body;
    const orgId = req.user.orgId;
    const employee = await Employee.create({ first_name, last_name, email, phone, organisation_id: orgId });

    await Log.create({ organisation_id: orgId, user_id: req.user.userId, action: 'employee_created', meta: { employeeId: employee.id } });
    res.status(201).json(employee);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

async function updateEmployee(req, res) {
  try {
    const { id } = req.params;
    const orgId = req.user.orgId;
    const employee = await Employee.findOne({ where: { id, organisation_id: orgId } });
    if (!employee) return res.status(404).json({ message: 'Employee not found' });

    await employee.update(req.body);
    await Log.create({ organisation_id: orgId, user_id: req.user.userId, action: 'employee_updated', meta: { employeeId: employee.id } });

    res.json(employee);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

async function deleteEmployee(req, res) {
  try {
    const { id } = req.params;
    const orgId = req.user.orgId;
    const employee = await Employee.findOne({ where: { id, organisation_id: orgId } });
    if (!employee) return res.status(404).json({ message: 'Employee not found' });

    await employee.destroy();
    await Log.create({ organisation_id: orgId, user_id: req.user.userId, action: 'employee_deleted', meta: { employeeId: id } });

    res.status(204).send();
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

module.exports = { listEmployees, getEmployee, createEmployee, updateEmployee, deleteEmployee };
