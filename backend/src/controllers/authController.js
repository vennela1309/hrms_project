// src/controllers/authController.js
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { Organisation, User, Log } = require('../models');

async function register(req, res) {
  try {
    const { orgName, adminName, email, password } = req.body;
    if (!orgName || !email || !password) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    // create organisation
    const org = await Organisation.create({ name: orgName });

    // create user
    const password_hash = await bcrypt.hash(password, 10);
    const user = await User.create({
      organisation_id: org.id,
      email,
      password_hash,
      name: adminName || '',
    });

    // create token
    const token = jwt.sign({ userId: user.id, orgId: org.id }, process.env.JWT_SECRET, { expiresIn: '8h' });

    // log
    await Log.create({
      organisation_id: org.id,
      user_id: user.id,
      action: 'organisation_created',
      meta: { orgId: org.id, userId: user.id },
    });

    return res.status(201).json({ token });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: err.message });
  }
}

async function login(req, res) {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Missing credentials' });

    // find user
    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(401).json({ message: 'Invalid credentials' });

    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) return res.status(401).json({ message: 'Invalid credentials' });

    const token = jwt.sign({ userId: user.id, orgId: user.organisation_id }, process.env.JWT_SECRET, { expiresIn: '8h' });

    // log
    await Log.create({
      organisation_id: user.organisation_id,
      user_id: user.id,
      action: 'user_login',
      meta: { userId: user.id },
    });

    return res.json({ token });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: err.message });
  }
}

module.exports = { register, login };
