const express = require('express');
const { getSlots, setSlotLimit } = require('../controllers/slotController');
const { protect, admin } = require('../middleware/authMiddleware');
const router = express.Router();

router.get('/', getSlots);
router.post('/', protect, admin, setSlotLimit);

module.exports = router;
