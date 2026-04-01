const { Application, Club, User } = require('../models');

exports.applyToClub = async (req, res) => {
  try {
    const { clubId } = req.body;
    const userId = req.userData.id;

    const existingApp = await Application.findOne({ where: { clubId, userId } });
    if (existingApp) return res.status(400).json({ message: 'Already applied' });

    const application = await Application.create({ clubId, userId, status: 'PENDING' });
    res.status(201).json(application);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getUserApplications = async (req, res) => {
  try {
    const applications = await Application.findAll({
      where: { userId: req.userData.id },
      include: [{ model: Club, attributes: ['id', 'name'] }]
    });
    res.status(200).json(applications);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getClubApplications = async (req, res) => {
  try {
    const { clubId } = req.params;
    const applications = await Application.findAll({
      where: { clubId },
      include: [{ model: User, attributes: ['id', 'name', 'email'] }]
    });
    res.status(200).json(applications);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.processApplication = async (req, res) => {
  try {
    const { applicationId, status } = req.body;
    const leaderId = req.userData.id;

    const application = await Application.findByPk(applicationId, { include: Club });
    if (!application) return res.status(404).json({ message: 'Application not found' });

    if (application.Club.leaderId !== leaderId && req.userData.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Not authorized for this club' });
    }

    application.status = status;
    await application.save();
    res.status(200).json(application);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.deleteApplication = async (req, res) => {
  try {
    const application = await Application.findOne({
      where: { id: req.params.id, userId: req.userData.id }
    });
    if (!application) return res.status(404).json({ message: 'Application not found' });
    
    await application.destroy();
    res.status(200).json({ message: 'Application canceled' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.kickMember = async (req, res) => {
  try {
    const { clubId, userId } = req.body;
    const leaderId = req.userData.id;

    const club = await Club.findByPk(clubId);
    if (!club || (club.leaderId !== leaderId && req.userData.role !== 'ADMIN')) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await Application.destroy({ where: { clubId, userId, status: 'ACCEPTED' } });
    res.status(200).json({ message: 'User kicked out' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};