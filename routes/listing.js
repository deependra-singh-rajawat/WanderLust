const express = require("express");
const router = express.Router();
const Listing = require("../models/listing.js");
const wrapAsync = require("../utils/warpAsync.js");
const {listingSchema,reviewSchema} = require("../schema.js");
const ExpressError = require("../utils/ExpressError.js");
const { resourceUsage } = require("process");

// schema k validation ko middlware ko conver karna 
const validateListing = (req,res,next) =>{
    let {error} = listingSchema.validate(req.body);
    if(error){
        let errMsg = error.details.map((el) => el.message).join(",");
        throw new ExpressError(400,errMsg);
    }  
    else{
        next();
    }
};

//index route 
router.get("/",wrapAsync( async (req,res) =>{
    const allListing = await Listing.find({});
    res.render("listings/index.ejs",{allListing});
}));

// Create : New & Create ye :id se pahle likhe h varna {cast to object failed value aaji h }
router.get("/new", (req,res) => {
    res.render("listings/new.ejs");
});


// ye request aayegi index.ejs se //  show route 
router.get("/:id",wrapAsync(async(req,res) => {
    let {id} = req.params;
    const listing = await Listing.findById(id).populate("reviews");
    if(!listing){
        req.flash("error","Listing you requested does not existed");
        return  res.redirect("/listings");
    }
    res.render("listings/show.ejs",{listing});
}));

// new se request aarhi h 
// post m body se aati h request 
router.post("/",validateListing, wrapAsync(async (req,res,next)=>{
        // if(!req.body.listing){
        //     throw new ExpressError(400,"Send valid data for listing")
        // }
        // let listing = new Listing(req.body.listing);
        // if(!listing.title){
        //     throw new ExpressError(400,"Title is missing!")
        // }
        // if(!listing.description){
        //     throw new ExpressError(400,"Description is missing!")
        // }
        // if(!listing.location){
        //     throw new ExpressError(400,"Location is missing!")
        // }
        // let{title,description,image,price,location,country} = req.body;

        let listing = new Listing(req.body.listing);
        await listing.save();
        req.flash("success","New Listing Created!");
        res.redirect("/listings");
}));

// get edit
router.get("/:id/edit",wrapAsync(async(req,res) =>{
    let {id} = req.params;
    let listing = await Listing.findById(id);
    if(!listing){
        req.flash("error","Listing you requested does not existed");
        return  res.redirect("/listings");
    }
    res.render("listings/edit.ejs",{listing});
}));

router.put("/:id",validateListing, wrapAsync( async (req,res)=>{
    if(!req.body.listing){
            throw new ExpressError(400,"Send valid data for listing")
    }
    let {id} = req.params;
    // let listing = new Listing(req.body.listing);
    console.log(req.body.listing);
    await Listing.findByIdAndUpdate(id,{...req.body.listing});
    req.flash("success","Listing Updated!");
    res.redirect("/listings");
}));

// DELETE 
router.delete("/:id",wrapAsync( async (req,res) => {
    let {id} = req.params;
    await Listing.findByIdAndDelete(id);
    req.flash("success","Listing Deleted!");
    res.redirect("/listings");
}));

module.exports = router;