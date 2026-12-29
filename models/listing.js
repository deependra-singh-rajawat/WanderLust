// listing h schema or model h 
const mongoose = require("mongoose");
let Schema = mongoose.Schema;
const User = require("./user.js");
const Review = require("./review.js");
const DEFAULT_IMAGE =
    "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=60";
 
// model
const ListingSchema = new Schema({
    title: {
       type: String,
       required: true,
    },
    description: String,
    image: {
        type: String,
        default: DEFAULT_IMAGE,
        set: (v) =>
            typeof v === "string" && v.trim() !== "" ? v.trim() : DEFAULT_IMAGE,
    },
    price: {
        type: Number,
        required: true,
        min: 0,
    },
    location: String,
    country: String,
    reviews:[
        {
          type: Schema.Types.ObjectId,
          ref: "Review",
        }
    ],
    owner: {
        type: Schema.Types.ObjectId,
        ref: "User",
    },
});
ListingSchema.post("findOneAndDelete", async(listing) =>{
    if(listing){
    await Review.deleteMany({_id: {$in: listing.reviews}});
    }
});

//schema
const Listing = mongoose.model("Listing",ListingSchema);
module.exports = Listing;