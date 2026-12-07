const express = require('express');
const ctrl = require('../controllers/turfController');

const router = express.Router();

router.get('/health', ctrl.getHealth);
router.get('/bootstrap', ctrl.getBootstrap);
router.put('/state', ctrl.syncFullState);

router.get('/turfs', ctrl.listTurfs);
router.post('/turfs', ctrl.createTurf);
router.put('/turfs/:id', ctrl.updateTurf);
router.delete('/turfs/:id', ctrl.deleteTurf);

router.get('/bookings', ctrl.listBookings);
router.post('/bookings', ctrl.createBooking);
router.patch('/bookings/:id/status', ctrl.updateBookingStatus);
router.patch('/bookings/:id/settle', ctrl.settleBooking);
router.delete('/bookings/:id', ctrl.deleteBooking);

router.get('/blocks', ctrl.listBlocks);
router.post('/blocks', ctrl.createBlock);
router.delete('/blocks/:id', ctrl.deleteBlock);

router.get('/coupons', ctrl.listCoupons);
router.post('/coupons', ctrl.upsertCoupon);
router.patch('/coupons/:code/toggle', ctrl.toggleCoupon);
router.delete('/coupons/:code', ctrl.deleteCoupon);

router.get('/teams', ctrl.listTeams);
router.post('/teams', ctrl.createTeam);

router.get('/tournaments', ctrl.listTournaments);
router.post('/tournaments', ctrl.createTournament);
router.post('/tournaments/:id/matches', ctrl.addTournamentMatch);
router.patch('/tournaments/:id/matches/:matchId', ctrl.updateMatchScore);

router.get('/inquiries', ctrl.listInquiries);
router.post('/inquiries', ctrl.createInquiry);
router.patch('/inquiries/:id', ctrl.updateInquiryStatus);
router.delete('/inquiries/:id', ctrl.deleteInquiry);

router.get('/pricing-rules', ctrl.getPricingRules);
router.put('/pricing-rules', ctrl.updatePricingRules);

module.exports = router;
