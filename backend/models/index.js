const sequelize = require('../config/db');
const User = require('./User');
const Club = require('./Club');
const Application = require('./Application');
const Event = require('./Event');
const Message = require('./Message');

User.hasOne(Club, { foreignKey: 'leaderId', as: 'managedClub' });
Club.belongsTo(User, { foreignKey: 'leaderId', as: 'leader' });

User.hasMany(Application, { foreignKey: 'userId' });
Application.belongsTo(User, { foreignKey: 'userId' });

Club.hasMany(Application, { foreignKey: 'clubId' });
Application.belongsTo(Club, { foreignKey: 'clubId' });

Club.hasMany(Event, { foreignKey: 'clubId' });
Event.belongsTo(Club, { foreignKey: 'clubId' });

Club.hasMany(Message, { foreignKey: 'clubId' });
Message.belongsTo(Club, { foreignKey: 'clubId' });

User.hasMany(Message, { foreignKey: 'senderId' });
Message.belongsTo(User, { foreignKey: 'senderId', as: 'sender' });

module.exports = {
  sequelize,
  User,
  Club,
  Application,
  Event,
  Message,
};