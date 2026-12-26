const express = require("express");
// const router = express.Router();
const router = express.Router({ mergeParams: true });
const wrapAsync = require("../utils/warpAsync.js");
const {reviewSchema} = require("../schema.js");
const ExpressError = require("../utils/ExpressError.js");
const Review = require("../models/review.js");
const { resourceUsage } = require("process");
const Listing = require("../models/listing.js");


// review k liye validation 
const validateReview = (req,res,next) =>{
    let {error} = reviewSchema.validate(req.body);
    if(error){
        let errMsg = error.details.map((el) => el.message).join(",");
        throw new ExpressError(400,errMsg);
    }  
    else{
        next();
    }
};

// reviews post route 
router.post("/",validateReview, wrapAsync( async(req,res) =>{
    let listing = await Listing.findById(req.params.id); // url data
    let newReview = new Review(req.body.review); // form se data 

    listing.reviews.push(newReview);

    await newReview.save();
    await listing.save();

    console.log("new review saved");
    // res.send("new review saved");
    req.flash("success","New Review Created!");
    res.redirect(`/listings/${listing._id}`);
}));

// Review Delte route 
router.delete("/:reviewId",wrapAsync( async(req,res,next) =>{
    let {id,reviewId} = req.params;
    await Listing.findByIdAndUpdate(id,{$pull: {reviews: reviewId}});
    await Review.findByIdAndDelete(reviewId);
    req.flash("success","Review Deleted!");
    res.redirect(`/listings/${id}`);
}));

module.exports = router;

