const { Club, User } = require('../models');
const { Op } = require('sequelize');

exports.createClub = async (req, res) => {
  try {
    const { name, description, photoUrl } = req.body;
    const club = await Club.create({ name, description, photoUrl });
    res.status(201).json(club);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getClubs = async (req, res) => {
  try {
    const { search } = req.query;
    let whereClause = {};
    
    if (search) {
      whereClause = {
        [Op.or]: [
          { name: { [Op.iLike]: `%${search}%` } },
          { description: { [Op.iLike]: `%${search}%` } }
        ]
      };
    }

    const clubs = await Club.findAll({ 
      where: whereClause,
      include: [{ model: User, as: 'leader', attributes: ['name', 'email'] }] 
    });
    res.status(200).json(clubs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getClubById = async (req, res) => {
  try {
    const club = await Club.findByPk(req.params.id, {
      include: [{ model: User, as: 'leader', attributes: ['name', 'email'] }]
    });
    if (!club) return res.status(404).json({ message: 'Club not found' });
    res.status(200).json(club);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.updateClub = async (req, res) => {
  try {
    const { name, description, photoUrl } = req.body;
    const club = await Club.findByPk(req.params.id);
    
    if (!club) return res.status(404).json({ message: 'Club not found' });
    
    club.name = name || club.name;
    club.description = description || club.description;
    club.photoUrl = photoUrl || club.photoUrl;
    
    await club.save();
    res.status(200).json(club);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.deleteClub = async (req, res) => {
  try {
    const club = await Club.findByPk(req.params.id);
    if (!club) return res.status(404).json({ message: 'Club not found' });
    await club.destroy();
    res.status(200).json({ message: 'Club deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.assignLeader = async (req, res) => {
  try {
    const { clubId, userId } = req.body;
    const club = await Club.findByPk(clubId);
    const user = await User.findByPk(userId);

    if (!club || !user) return res.status(404).json({ message: 'Not found' });

    user.role = 'LEADER';
    await user.save();

    club.leaderId = user.id;
    await club.save();

    res.status(200).json({ message: 'Leader assigned successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};