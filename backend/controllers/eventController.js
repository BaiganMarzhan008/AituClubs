const { Event, Club } = require('../models');

exports.createEvent = async (req, res) => {
  try {
    const { clubId, title, description, date, location } = req.body;
    const club = await Club.findByPk(clubId);
    if (!club || (club.leaderId !== req.userData.id && req.userData.role !== 'ADMIN')) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    const event = await Event.create({ clubId, title, description, date, location });
    res.status(201).json(event);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getEvents = async (req, res) => {
  try {
    const events = await Event.findAll();
    res.status(200).json(events);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getClubEvents = async (req, res) => {
  try {
    const events = await Event.findAll({ where: { clubId: req.params.clubId } });
    res.status(200).json(events);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.updateEvent = async (req, res) => {
  try {
    const event = await Event.findByPk(req.params.id, { include: Club });
    if (!event) return res.status(404).json({ message: 'Event not found' });
    if (event.Club.leaderId !== req.userData.id && req.userData.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Not authorized' });
    }
    await event.update(req.body);
    res.status(200).json(event);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.deleteEvent = async (req, res) => {
  try {
    const event = await Event.findByPk(req.params.id, { include: Club });
    if (!event) return res.status(404).json({ message: 'Event not found' });
    if (event.Club.leaderId !== req.userData.id && req.userData.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Not authorized' });
    }
    await event.destroy();
    res.status(200).json({ message: 'Event deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};