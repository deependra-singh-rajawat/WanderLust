const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
const methdOverride = require("method-override");
const ejsMate = require("ejs-mate");
 const session = require("express-session");
const listingsRouter = require("./routes/listing.js");
const reviewsRouter = require("./routes/review.js");
const userRouter =  require("./routes/user.js");
const ExpressError = require("./utils/ExpressError.js");
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");
const { getMaxListeners } = require("cluster");
const user = require("./models/user.js");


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

const sessionOptions = {
    secret: "mysupersecretcode",
    resave: false,
    saveUninitialized : true,
    cookie: {
        expires : Date.now()+ 7*24*60*60*1000,
        maxAge:  7*24*60*60*1000,
        httpOnly: true,
    },
};
app.get("/",(req,res) => {
    res.send("hi , I am root ");
});

app.use(session(sessionOptions));
app.use(flash());

// passport 
app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));  // use static authenticate method of model in LocalStrategy
// use static serialize and deserialize of model for passport session support
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use((req,res,next) =>{
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    res.locals.currUser = req.user; 
    next();
});

// Demo route 
// app.get("/demouser",async(req,res)=>{
//     let fakeUser = new User({
//         email: "student@gmail.com",
//         username: "delta-student",// ye kud se add kar deta h 
//     });
//    const registerUser = await User.register(fakeUser,"helloworld");
//    res.send(registerUser);
// });



app.use("/listings", listingsRouter);
app.use("/listings/:id/reviews", reviewsRouter);
app.use("/", userRouter);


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