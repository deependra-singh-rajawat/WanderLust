const express = require("express");
// const router = express.Router();
const router = express.Router({ mergeParams: true });
const wrapAsync = require("../utils/warpAsync.js");
const Review = require("../models/review.js");
const Listing = require("../models/listing.js");
const {validateReview, isLoggedIn}= require("../middleware.js");
const {isreviewAuthor} = require("../middleware.js");

// reviews post route 
router.post("/",
    isLoggedIn,
    validateReview, wrapAsync( async(req,res) =>{
    let listing = await Listing.findById(req.params.id); // url data
    let newReview = new Review(req.body.review); // form se data 
    newReview.author = req.user._id;
    console.log(newReview);
    listing.reviews.push(newReview);

    await newReview.save();
    await listing.save();

    console.log("new review saved");
    // res.send("new review saved");
    req.flash("success","New Review Created!");
    res.redirect(`/listings/${listing._id}`);
}));

// Review Delte route 
router.delete("/:reviewId",
    isLoggedIn,
    isreviewAuthor,
    wrapAsync( async(req,res,next) =>{
    let {id,reviewId} = req.params;
    await Listing.findByIdAndUpdate(id,{$pull: {reviews: reviewId}});
    await Review.findByIdAndDelete(reviewId);
    req.flash("success","Review Deleted!");
    res.redirect(`/listings/${id}`);
}));

module.exports = router;

