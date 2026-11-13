const mongoose = require("mongoose");
const { apiJson } = require("./plugins/apiJson");

const staffMemberSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    role: { type: String, required: true, trim: true },
    // Optional Kannada versions; the public site falls back to name/role when empty.
    nameKn: { type: String, default: "", trim: true },
    roleKn: { type: String, default: "", trim: true },
    group: {
      type: String,
      enum: ["org-chart", "governing-council"],
      required: true,
    },
    order: { type: Number, default: 0 },
    photo: { type: String, default: "" },
  },
  { timestamps: true }
);

staffMemberSchema.index({ group: 1, order: 1 });
apiJson(staffMemberSchema);

module.exports = mongoose.model("StaffMember", staffMemberSchema);
