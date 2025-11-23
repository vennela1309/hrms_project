// src/controllers/teamController.js
const { Team, Employee, EmployeeTeam, Log } = require('../models');

async function listTeams(req, res) {
  try {
    const orgId = req.user.orgId;
    const teams = await Team.findAll({
      where: { organisation_id: orgId },
      include: [{ model: Employee, through: { attributes: [] } }],
    });
    res.json(teams);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

async function createTeam(req, res) {
  try {
    const orgId = req.user.orgId;
    const { name, description } = req.body;
    const team = await Team.create({ name, description, organisation_id: orgId });
    await Log.create({ organisation_id: orgId, user_id: req.user.userId, action: 'team_created', meta: { teamId: team.id } });
    res.status(201).json(team);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

async function updateTeam(req, res) {
  try {
    const orgId = req.user.orgId;
    const { id } = req.params;
    const team = await Team.findOne({ where: { id, organisation_id: orgId } });
    if (!team) return res.status(404).json({ message: 'Team not found' });
    await team.update(req.body);
    await Log.create({ organisation_id: orgId, user_id: req.user.userId, action: 'team_updated', meta: { teamId: team.id } });
    res.json(team);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

async function deleteTeam(req, res) {
  try {
    const orgId = req.user.orgId;
    const { id } = req.params;
    const team = await Team.findOne({ where: { id, organisation_id: orgId } });
    if (!team) return res.status(404).json({ message: 'Team not found' });
    await team.destroy();
    await Log.create({ organisation_id: orgId, user_id: req.user.userId, action: 'team_deleted', meta: { teamId: id } });
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

// assign single employee
async function assignEmployee(req, res) {
  try {
    const orgId = req.user.orgId;
    const { teamId } = req.params;
    const { employeeId } = req.body;

    // ensure team belongs to org
    const team = await Team.findOne({ where: { id: teamId, organisation_id: orgId } });
    if (!team) return res.status(404).json({ message: 'Team not found' });

    const employee = await Employee.findOne({ where: { id: employeeId, organisation_id: orgId } });
    if (!employee) return res.status(404).json({ message: 'Employee not found' });

    // create join row if doesn't exist
    const [row, created] = await EmployeeTeam.findOrCreate({
      where: { team_id: teamId, employee_id: employeeId },
      defaults: { team_id: teamId, employee_id: employeeId },
    });

    await Log.create({ organisation_id: orgId, user_id: req.user.userId, action: 'assigned_employee_to_team', meta: { employeeId, teamId } });

    res.json({ assigned: created, row });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

// unassign
async function unassignEmployee(req, res) {
  try {
    const orgId = req.user.orgId;
    const { teamId } = req.params;
    const { employeeId } = req.body;

    const team = await Team.findOne({ where: { id: teamId, organisation_id: orgId } });
    if (!team) return res.status(404).json({ message: 'Team not found' });

    const employee = await Employee.findOne({ where: { id: employeeId, organisation_id: orgId } });
    if (!employee) return res.status(404).json({ message: 'Employee not found' });

    const row = await EmployeeTeam.findOne({ where: { team_id: teamId, employee_id: employeeId } });
    if (!row) return res.status(404).json({ message: 'Assignment not found' });

    await row.destroy();
    await Log.create({ organisation_id: orgId, user_id: req.user.userId, action: 'unassigned_employee_from_team', meta: { employeeId, teamId } });

    res.status(204).send();
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}

module.exports = { listTeams, createTeam, updateTeam, deleteTeam, assignEmployee, unassignEmployee };
