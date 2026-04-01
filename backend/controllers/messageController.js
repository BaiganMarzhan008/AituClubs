const { Message, User, Application } = require('../models');

exports.sendMessage = async (req, res) => {
  try {
    const { clubId, content } = req.body;
    const senderId = req.userData.id;

    const isMember = await Application.findOne({ where: { clubId, userId: senderId, status: 'ACCEPTED' } });
    const isAdmin = req.userData.role === 'ADMIN';

    if (!isMember && !isAdmin) {
      return res.status(403).json({ message: 'Not a member of this club' });
    }

    const message = await Message.create({ clubId, senderId, content });
    res.status(201).json(message);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getClubMessages = async (req, res) => {
  try {
    const { clubId } = req.params;
    const userId = req.userData.id;

    const isMember = await Application.findOne({ where: { clubId, userId, status: 'ACCEPTED' } });
    const isAdmin = req.userData.role === 'ADMIN';

    if (!isMember && !isAdmin) {
      return res.status(403).json({ message: 'Not a member of this club' });
    }

    const messages = await Message.findAll({
      where: { clubId },
      include: [{ model: User, as: 'sender', attributes: ['id', 'name'] }],
      order: [['createdAt', 'ASC']]
    });
    res.status(200).json(messages);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.updateMessage = async (req, res) => {
  try {
    const { content } = req.body;
    const message = await Message.findByPk(req.params.id);
    
    if (!message) return res.status(404).json({ message: 'Message not found' });
    if (message.senderId !== req.userData.id) return res.status(403).json({ message: 'Not authorized' });

    message.content = content;
    await message.save();
    res.status(200).json(message);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.deleteMessage = async (req, res) => {
  try {
    const message = await Message.findByPk(req.params.id);
    if (!message) return res.status(404).json({ message: 'Message not found' });
    if (message.senderId !== req.userData.id && req.userData.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Not authorized' });
    }
    await message.destroy();
    res.status(200).json({ message: 'Message deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};