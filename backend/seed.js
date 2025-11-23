// src/seed.js
require('dotenv').config();
const bcrypt = require('bcrypt');
const { sequelize, Organisation, User, Employee, Team, EmployeeTeam } = require('./models');

async function seed() {
  try {
    await sequelize.authenticate();
    await sequelize.sync({ force: true }); // WARNING: drops tables first

    const org = await Organisation.create({ name: 'Demo Org' });
    const password_hash = await bcrypt.hash('password123', 10);
    const admin = await User.create({ organisation_id: org.id, email: 'admin@demo.com', password_hash, name: 'Admin User' });

    const emp1 = await Employee.create({ organisation_id: org.id, first_name: 'Alice', last_name: 'Smith', email: 'alice@demo.com' });
    const emp2 = await Employee.create({ organisation_id: org.id, first_name: 'Bob', last_name: 'Jones', email: 'bob@demo.com' });

    const team1 = await Team.create({ organisation_id: org.id, name: 'Support', description: 'Support team' });
    const team2 = await Team.create({ organisation_id: org.id, name: 'Engineering', description: 'Engineering team' });

    await EmployeeTeam.create({ employee_id: emp1.id, team_id: team1.id });
    await EmployeeTeam.create({ employee_id: emp2.id, team_id: team2.id });

    console.log('Seed complete. Admin credentials: admin@demo.com / password123');
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

seed();
