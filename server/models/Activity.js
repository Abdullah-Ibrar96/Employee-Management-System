import mongoose from "mongoose";

const activitySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    action: {
      type: String,
      required: true, // e.g. "created_task", "applied_leave", "marked_attendance"
    },
    description: {
      type: String,
      required: true, // human-readable summary shown in the widget
    },
  },
  { timestamps: true }
);

export default mongoose.model("Activity", activitySchema);
