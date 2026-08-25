import mongoose from "mongoose";

const designationSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Designation title is required"],
      trim: true,
    },
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
      required: [true, "Designation must belong to a department"],
    },
  },
  { timestamps: true }
);

export default mongoose.model("Designation", designationSchema);
