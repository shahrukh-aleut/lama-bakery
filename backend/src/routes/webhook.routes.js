const router = require("express").Router();
const paymentController = require("../controllers/payment.controller");

router.post("/razorpay", paymentController.webhook);

module.exports = router;