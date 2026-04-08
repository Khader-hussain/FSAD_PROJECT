import Certification from '../models/Certification.js';

export const getCerts = async (req, res) => {
  try {
    const certs = await Certification.findAll({ where: { userId: req.user.id } });
    res.json(certs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createCert = async (req, res) => {
  try {
    const { name, issuingOrg, issueDate, expiryDate } = req.body;
    let documentUrl = '';

    if (req.file) {
      documentUrl = `/uploads/${req.file.filename}`;
    }

    const cert = await Certification.create({
      userId: req.user.id,
      name,
      issuingOrg,
      issueDate,
      expiryDate: expiryDate || null,
      documentUrl,
    });

    res.status(201).json(cert);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateCert = async (req, res) => {
  try {
    const cert = await Certification.findByPk(req.params.id);

    if (!cert) {
      return res.status(404).json({ message: 'Certification not found' });
    }

    if (cert.userId !== req.user.id) {
      return res.status(401).json({ message: 'User not authorized' });
    }

    const updatedData = { ...req.body };
    if (req.file) {
      updatedData.documentUrl = `/uploads/${req.file.filename}`;
    }

    await cert.update(updatedData);

    res.json(cert);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteCert = async (req, res) => {
  try {
    const cert = await Certification.findByPk(req.params.id);

    if (!cert) {
      return res.status(404).json({ message: 'Certification not found' });
    }

    if (cert.userId !== req.user.id) {
      return res.status(401).json({ message: 'User not authorized' });
    }

    await cert.destroy();
    res.json({ id: req.params.id });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
