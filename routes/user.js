const express = require("express");
// const router = express.Router();
const router = express.Router({ mergeParams: true });
const wrapAsync = require("../utils/warpAsync.js");
const User = require("../models/user.js");

router.get("/signup",(req,res) =>{
    res.render("users/signup.ejs");
});
router.post("/signup", wrapAsync(async(req,res) =>{
    try{
        let {username, email, password} =  req.body;
        let newUser = new User({username,email});
        const registerUser = await  User.register(newUser,password);
        console.log(registerUser);
        req.flash("success","Welcome to Wanderlust");
        res.redirect("/listings");
    }
    catch(e){
        req.flash("error",e.message);
        res.redirect("/signup");
    }
}));


module.exports = router;