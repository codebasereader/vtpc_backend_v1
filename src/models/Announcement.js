const mongoose = require("mongoose");
const { safeLinkValidator } = require("../utils/validate");
const { bilingualSchema } = require("./schemas/common");
const { apiJson } = require("./plugins/apiJson");

// A scrolling announcement on the home page. It may carry an external
// link or an uploaded PDF/document (both optional).
const announcementSchema = new mongoose.Schema(
  {
    message: { type: bilingualSchema, default: () => ({}) },
    order: { type: Number, default: 0 },
    // Only active announcements scroll in the home-page ticker.
    isActive: { type: Boolean, default: true },
    link: { type: String, default: "", trim: true, validate: safeLinkValidator },
    fileUrl: { type: String, default: "", validate: safeLinkValidator },
  },
  { timestamps: true }
);

announcementSchema.index({ order: 1 });
apiJson(announcementSchema);

module.exports = mongoose.model("Announcement", announcementSchema);
