import User from "../models/User.js";

function publicProfile(user) {
  return {
    id: user._id.toString(),
    fullName: user.fullName,
    email: user.email,
    accountType: user.accountType,
    phoneNumber: user.phoneNumber,
    city: user.city,
  };
}

export async function getProfile(req, res, next) {
  try {
    const user = await User.findById(req.user.id).select("fullName email accountType phoneNumber city");
    if (!user) return res.status(404).json({ error: { message: "User not found" } });
    return res.json({ data: { user: publicProfile(user) } });
  } catch (error) {
    return next(error);
  }
}

export async function updateProfile(req, res, next) {
  try {
    const { fullName, phoneNumber, city } = req.body || {};
    if (
      (fullName !== undefined && (typeof fullName !== "string" || fullName.trim().length < 2))
      || (phoneNumber !== undefined && typeof phoneNumber !== "string")
      || (city !== undefined && typeof city !== "string")
      || (fullName === undefined && phoneNumber === undefined && city === undefined)
    ) {
      return res.status(400).json({ error: { message: "Invalid profile details" } });
    }

    const updates = {};
    if (fullName !== undefined) updates.fullName = fullName.trim();
    if (phoneNumber !== undefined) updates.phoneNumber = phoneNumber.trim();
    if (city !== undefined) updates.city = city.trim();

    const user = await User.findByIdAndUpdate(req.user.id, updates, {
      new: true,
      runValidators: true,
    }).select("fullName email accountType phoneNumber city");
    if (!user) return res.status(404).json({ error: { message: "User not found" } });
    return res.json({ message: "Profile updated successfully", data: { user: publicProfile(user) } });
  } catch (error) {
    return next(error);
  }
}
