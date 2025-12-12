const express = require('express');
const router = express.Router();
const { authenticateUser } = require('../middleware/auth');
const TransitionController = require("../controller/TransitionController");

router.get(
  "/transition/executors/accept/:token",
   authenticateUser,
  TransitionController.getExecutoraccept
);
router.get(
  "/transition/executors/accept/status/:token",
   authenticateUser,
  TransitionController.getExecutoraccept
  
);

// All routes require authentication
// router.use();

// GET transition planning page
router.get('/transition',authenticateUser, TransitionController.getTransitionPage);

// POST add executor
router.post('/transition/executors', authenticateUser,TransitionController.addExecutor);

// GET executor data for editing
router.get('/transition/executors/:executorId/edit', authenticateUser,TransitionController.getExecutorForEdit);

// PUT update executor
router.put('/transition/executors/:executorId',authenticateUser, TransitionController.updateExecutor);

// DELETE remove executor
router.delete('/transition/executors/:executorId', authenticateUser,TransitionController.removeExecutor);

// POST resend executor invitation
router.post('/transition/executors/:executorId/resend', authenticateUser,TransitionController.resendExecutorInvitation);

// POST add beneficiary
router.post('/transition/beneficiaries', authenticateUser,TransitionController.addBeneficiary);

// GET beneficiary data for editing
router.get('/transition/beneficiaries/:beneficiaryId/edit',authenticateUser, TransitionController.getBeneficiaryForEdit);

// PUT update beneficiary
router.put('/transition/beneficiaries/:beneficiaryId', authenticateUser,TransitionController.updateBeneficiary);

// DELETE remove beneficiary
router.delete('/transition/beneficiaries/:beneficiaryId', authenticateUser,TransitionController.removeBeneficiary);

// POST resend beneficiary notification
router.post('/transition/beneficiaries/:beneficiaryId/resend', authenticateUser,TransitionController.resendBeneficiaryNotification);

// POST save draft
router.post('/transition/save-draft', authenticateUser,TransitionController.saveDraft);

// POST finalize transition plan
router.post('/transition/finalize', authenticateUser,TransitionController.finalizeTransition);

// GET transition plan data (AJAX)
router.get('/transition/data',authenticateUser, TransitionController.getTransitionPlan);

// POST update executor status
router.post('/transition/executors/:executorId/status',authenticateUser, TransitionController.updateExecutorStatus);
router.get('/transition/executors/:executorId/status', authenticateUser,TransitionController.getExecutorStatus);
router.get("/transition/executors/accept/:token",authenticateUser,TransitionController.getExecutoraccept);

module.exports = router;