const User = require('../models/User');
const bcrypt = require('bcryptjs');
const auth = require("../auth");
const { errorHandler } = require("../auth");

module.exports.registerUser = (req, res) => {

    if (!req.body.email.includes("@")){
        return res.status(400).send({ message: 'Invalid email format' });
    } else if (req.body.mobileNo.length !== 11){
        return res.status(400).send({ message: 'Mobile number is invalid'});
    } else if (req.body.password.length < 8) {
        return res.status(400).send({ message: 'Password must be atleast 8 characters long' });
    } else {
        let newUser = new User({
            firstName : req.body.firstName,
            lastName : req.body.lastName,
            email : req.body.email,
            mobileNo : req.body.mobileNo,
            password : bcrypt.hashSync(req.body.password, 10)
        })

        return newUser.save()
        .then(result => {
            return res.status(201).send({
                message: 'User registered successfully',
                user: result
            })
        })
        .catch(err => errorHandler(err, req, res));
    }
};

module.exports.loginUser = (req, res) => {

    if(req.body.email.includes("@")) {
        return User.findOne({ email: req.body.email })
        .then(result => {
            // if the user does not exist
            if(!result) {
                return res.status(404).send({ message: 'No email found' });
            // if the user exist
            } else {
      
                const isPasswordCorrect = bcrypt.compareSync(req.body.password, result.password);

                // If the password is correct
                if(isPasswordCorrect) {
                
                    return res.status(200).send({ 
                        message: 'User logged in successfully',
                        access : auth.createAccessToken(result)
                    });
                // if the password is incorrect
                } else {
                    return res.status(401).send({ message: 'Incorrect email or password' });
                }
            }
        })
        .catch(err => errorHandler(err, req, res));
    } else {
        return res.status(400).send({ message: 'Invalid email format' });
    } 
}

module.exports.getProfile = (req, res) => {

    return User.findById(req.user.id)
    .then(user => {

        if (!user){
            return res.status(404).send({ message: 'User not found' })
        } else {
            user.password = "";
            res.status(200).send(user);
        }
    })
    .catch(err => errorHandler(err, req, res));
};

module.exports.setAsAdmin = (req, res) => {
    User.findByIdAndUpdate(req.params.id, { isAdmin: true }, { new: true })
    .then(updatedUser => {
        if (!updatedUser) {
            return res.status(404).send({ error: "User not Found" });
        }
        res.status(200).send({ updatedUser: updatedUser });

    })
    .catch(error => {
        return res.status(500).send({ error: "Failed in Find", details: error });
    });
};

module.exports.updatePassword = (req, res) => {
    const { currentPassword, newPassword } = req.body;

    User.findById(req.user.id)
        .then(user => {
            if (!user) return res.status(404).send({ error: "User not found" });

            const isPasswordCorrect = bcrypt.compareSync(currentPassword, user.password);
            if (!isPasswordCorrect) {
                return res.status(401).send({ error: "Old password does not match" });
            }

            user.password = bcrypt.hashSync(newPassword, 10);
            return user.save();
        })
        .then(() => res.status(200).send({ message: "Password updated successfully" }))
        .catch(err => res.status(500).send({ error: "Internal Server Error", details: err }));
};

module.exports.updateProfile = (req, res) => {

    const { firstName, lastName, mobileNo, bio, imageLink } = req.body;

    const updateData = {
        firstName,
        lastName,
        mobileNo,
        bio,
        imageLink
    };

    User.findByIdAndUpdate(req.user.id, updateData, { new: true })
        .then(user => {
            if (!user) return res.status(404).send({ message: 'User not found' });
            
            user.password = undefined;
            res.status(200).send({
                message: "Profile updated successfully",
                user: user
            });
        })
        .catch(err => errorHandler(err, req, res));
};