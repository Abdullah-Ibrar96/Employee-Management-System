import Activity from "../models/Activity.js";

/**
 * Records an entry in the activity log. Called from other controllers
 * whenever a notable action happens (task created, leave applied, etc).
 * Fails silently (logs to console) so a logging issue never breaks
 * the main request.
 */
const logActivity = async (userId, action, description) => {
  try {
    await Activity.create({ user: userId, action, description });
  } catch (error) {
    console.error("Failed to log activity:", error.message);
  }
};

export default logActivity;
