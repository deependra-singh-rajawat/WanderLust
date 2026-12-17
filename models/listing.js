// listing h schema or model h 
const mongoose = require("mongoose");
let Schema = mongoose.Schema;

// model
const ListingSchema = new Schema({
    title: {
       type: String,
       required: true,
    },
    description: String,
    image: {
        type: String,
        default: "https://www.istockphoto.com/photo/maldives-swimming-pool-at-tropical-island-resort-hotel-beach-with-palm-trees-and-sun-gm2176590755-596071589?utm_source=unsplash&utm_medium=affiliate&utm_campaign=srp_photos_bottom&utm_content=https%3A%2F%2Funsplash.com%2Fs%2Fphotos%2Fhotel-beach&utm_term=hotel+beach%3A%3A%3A%3A484d3775-3fe8-4296-89ee-5a5bf0e6587e",
        set: (v) => v === "" ? "https://www.istockphoto.com/photo/maldives-swimming-pool-at-tropical-island-resort-hotel-beach-with-palm-trees-and-sun-gm2176590755-596071589?utm_source=unsplash&utm_medium=affiliate&utm_campaign=srp_photos_bottom&utm_content=https%3A%2F%2Funsplash.com%2Fs%2Fphotos%2Fhotel-beach&utm_term=hotel+beach%3A%3A%3A%3A484d3775-3fe8-4296-89ee-5a5bf0e6587e" : v,
    },
    price: Number,
    location: String,
    country: String,
});
//schema
const Listing = mongoose.model("Listing",ListingSchema);

module.exports = Listing;