import User from '../models/User.js';
import Certification from '../models/Certification.js';

export const getAllUsers = async (req, res) => {
  try {
    const users = await User.findAll({ attributes: { exclude: ['password'] } });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getAllCerts = async (req, res) => {
  try {
    const certs = await Certification.findAll({
      include: [{
        model: User,
        as: 'user',
        attributes: ['name', 'email']
      }]
    });
    res.json(certs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const sendReminder = async (req, res) => {
  const { certId } = req.body;
  try {
    const cert = await Certification.findByPk(certId, {
      include: [{
        model: User,
        as: 'user',
        attributes: ['name', 'email']
      }]
    });
    if (!cert) return res.status(404).json({ message: 'Cert not found' });

    // Mock sending email
    console.log(`[EMAIL MOCK] Reminder sent to ${cert.user.email} for ${cert.name} expiring on ${cert.expiryDate}`);
    
    res.json({ message: 'Reminder sent successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
