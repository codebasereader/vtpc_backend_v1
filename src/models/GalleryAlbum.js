const mongoose = require("mongoose");
const { bilingualSchema } = require("./schemas/common");
const { apiJson } = require("./plugins/apiJson");

const mediaSchema = new mongoose.Schema({
  type: { type: String, enum: ["photo", "video"], required: true },
  url: { type: String, required: true },
  caption: { type: bilingualSchema, default: () => ({}) },
});

const galleryAlbumSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    title: { type: bilingualSchema, default: () => ({}) },
    venue: { type: bilingualSchema, default: () => ({}) },
    description: { type: bilingualSchema, default: () => ({}) },
    // First day of the event, YYYY-MM-DD. Albums are listed newest first by this.
    eventDate: { type: String, default: "" },
    published: { type: Boolean, default: false },
    // At most one album is featured on the home page.
    featureOnHome: { type: Boolean, default: false },
    highlightText: { type: bilingualSchema, default: () => ({}) },
    // The photo used as the album cover; empty means the first photo.
    coverMediaId: { type: String, default: "" },
    media: { type: [mediaSchema], default: [] },
  },
  { timestamps: true }
);

apiJson(galleryAlbumSchema);

module.exports = mongoose.model("GalleryAlbum", galleryAlbumSchema);
