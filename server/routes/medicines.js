const router = require('express').Router();
const c = require('../controllers/medicineController');
const { protect } = require('../middleware/auth');

router.use(protect); // every medicine route requires a logged-in user

router.get('/stats', c.getStats); // must stay above "/:id"
router.route('/').get(c.listMedicines).post(c.createMedicine);
router.route('/:id').get(c.getMedicine).put(c.updateMedicine).delete(c.deleteMedicine);
router.patch('/:id/status', c.setStatus);

module.exports = router;
