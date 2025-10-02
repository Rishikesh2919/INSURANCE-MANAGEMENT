const adminService = require('../services/admin.service');

exports.getSummary = async (req, res) => {
    try {
        const summary = await adminService.getSummary();
        res.json(summary);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

