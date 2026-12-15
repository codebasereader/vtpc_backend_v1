const mongoose = require("mongoose");
const { safeLinkValidator } = require("../utils/validate");
const { bilingualSchema } = require("./schemas/common");
const { apiJson } = require("./plugins/apiJson");

// One entry in the public "RTI" dropdown. Each entry opens either an external
// link or an uploaded PDF/document.
const rtiMenuSchema = new mongoose.Schema(
  {
    title: { type: bilingualSchema, default: () => ({}) },
    order: { type: Number, default: 0 },
    link: { type: String, default: "", trim: true, validate: safeLinkValidator },
    fileUrl: { type: String, default: "", validate: safeLinkValidator },
  },
  { timestamps: true }
);

rtiMenuSchema.index({ order: 1 });
apiJson(rtiMenuSchema);

module.exports = mongoose.model("RtiMenu", rtiMenuSchema);
