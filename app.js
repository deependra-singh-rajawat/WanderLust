const express = require("express");
const app = express();
const Listing = require("./models/listing.js");
const mongoose = require("mongoose");
const path = require("path");
const methdOverride = require("method-override");
const ejsMate = require("ejs-mate");
const wrapAsync = require("./utils/warpAsync.js");
const ExpressError = require("./utils/ExpressError.js");
const {listingSchema} = require("./schema.js");
const { resourceUsage } = require("process");
app.set("view engine", "ejs");
app.set("views",path.join(__dirname,"views"));
app.use(express.static(path.join(__dirname,"/public")));
app.use(express.urlencoded({extended: true}));
app.use(express.json());
app.use(methdOverride("_method"));
main().then(res => console.log("connectedd to db"))
.catch(err => console.log(err));
async function main() {
  await mongoose.connect('mongodb://127.0.0.1:27017/wanderlust');
}
app.engine('ejs', ejsMate);

app.get("/",(req,res) => {
    res.send("hi , I am root ");
});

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
app.get("/listings",wrapAsync( async (req,res) =>{
    const allListing = await Listing.find({});
    res.render("listings/index.ejs",{allListing});
}));

// Create : New & Create ye :id se pahle likhe h varna {cast to object failed value aaji h }
app.get("/listings/new", (req,res) => {
    res.render("listings/new.ejs");
});


// ye request aayegi index.ejs se //  show route 
app.get("/listings/:id",wrapAsync(async(req,res) => {
    let {id} = req.params;
    const listing = await Listing.findById(id);
    res.render("listings/show.ejs",{listing});
}));

// new se request aarhi h 
// post m body se aati h request 
app.post("/listings",validateListing, wrapAsync(async (req,res,next)=>{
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
        res.redirect("/listings");
}));

// get edit
app.get("/listings/:id/edit",wrapAsync(async(req,res) =>{
    let {id} = req.params;
    let listing = await Listing.findById(id);
    res.render("listings/edit.ejs",{listing});
}));

app.put("/listings/:id",validateListing, wrapAsync( async (req,res)=>{
    if(!req.body.listing){
            throw new ExpressError(400,"Send valid data for listing")
    }
    let {id} = req.params;
    // let listing = new Listing(req.body.listing);
    console.log(req.body.listing);
    await Listing.findByIdAndUpdate(id,{...req.body.listing});
    res.redirect("/listings");
}));

// DELETE 
app.delete("/listings/:id",wrapAsync( async (req,res) => {
    let {id} = req.params;
    await Listing.findByIdAndDelete(id);
    res.redirect("/listings");
}));
// app.get("/testListin", async (req,res) => {
// // ek document add karwa rhe h 
//     let sampleListing = new Listing({
//         title: "my home",
//         description: "by the beach",
//         price: 1200,
//         location: "Calangute, Goa",
//         country: "India",
//     });
//     await sampleListing.save();
//     console.log("sample was saved");
//     res.send("sucessfull testing ");
// });

// => kya hoga ki ni glt url p request bej di to kuch response to jana chaiye na 
app.use("/{*splat}",(req,res,next)=>{
    next(new ExpressError(404, "Page not found"));
});

// ExpressError k liye 
app.use((err,req,res,next) =>{
    let {statusCode = 500 , message = "Something went wrong "} = err;
    // res.status(statusCode).send(message);
    res.status(statusCode).render("listings/error.ejs",{err});
});

// error handle middleware try catch k liye  
// app.use((err,req,res,next) =>{
//     res.send("something went wrong!");
// });
app.listen(8080, () => {
    console.log("server is listening ");
});