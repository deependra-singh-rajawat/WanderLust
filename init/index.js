// data ko db m dalna , existing data ko db m dalna 

const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../models/listing.js");

main().then(res => console.log("connectedd to db"))
.catch(err => console.log(err));
async function main() {
  await mongoose.connect('mongodb://127.0.0.1:27017/wanderlust');
}



const initDB = async() =>{
    await Listing.deleteMany({});
    await Listing.insertMany(initData.data);// initData ek object h na 
    console.log("data was savaed ");
};

initDB();