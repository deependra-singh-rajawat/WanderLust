const express = require("express");
const app = express();
const Listing = require("./models/listing.js");
const mongoose = require("mongoose");
const path = require("path");
const methdOverride = require("method-override");
const ejsMate = require("ejs-mate");
app.set("view engine", "ejs");
app.set("views",path.join(__dirname,"views"));
app.use(express.static(path.join(__dirname,"/public")));
app.use(express.urlencoded({extended: true}));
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

//index route 
app.get("/listings", async (req,res) =>{
    const allListing = await Listing.find({});
    res.render("listings/index.ejs",{allListing});
});

// Create : New & Create ye :id se pahle likhe h varna {cast to object failed value aaji h }
app.get("/listings/new", (req,res) => {
    res.render("listings/new.ejs");
});


// ye request aayegi index.ejs se //  show route 
app.get("/listings/:id", async(req,res) => {
    let {id} = req.params;
    const listing = await Listing.findById(id);
    res.render("listings/show.ejs",{listing});
});

// new se request aarhi h 
// post m body se aati h request 
app.post("/listings", async (req,res)=>{
    // let{title,description,image,price,location,country} = req.body;
    let listing = new Listing(req.body.listing);
    await listing.save();
    res.redirect("/listings");
});

// get edit
app.get("/listings/:id/edit", async(req,res) =>{
    let {id} = req.params;
    let listing = await Listing.findById(id);
    res.render("listings/edit.ejs",{listing});
});

app.put("/listings/:id", async (req,res)=>{
    let {id} = req.params;
    // let listing = new Listing(req.body.listing);
    console.log(req.body.listing);
    await Listing.findByIdAndUpdate(id,{...req.body.listing});
    res.redirect("/listings");
});

// DELETE 
app.delete("/listings/:id", async (req,res) => {
    let {id} = req.params;
    await Listing.findByIdAndDelete(id);
    res.redirect("/listings");
});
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

app.listen(8080, () => {
    console.log("server is listening ");
});