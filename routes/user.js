const express = require('express');
const userController = require('../controllers/user');
const { verify, verifyAdmin } = require("../auth");
const router = express.Router();
//const passport = require('passport');

router.post("/register", userController.registerUser);

router.post("/login", userController.loginUser);

router.get("/details", verify, userController.getProfile);

router.patch("/:id/set-as-admin", verify, verifyAdmin, userController.setAsAdmin);

router.patch("/update-password", verify,  userController.updatePassword);

router.patch("/update-profile", verify, userController.updateProfile);


module.exports = router;