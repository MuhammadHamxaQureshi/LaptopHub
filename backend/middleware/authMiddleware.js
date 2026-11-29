import mongoose from "mongoose";
import User from "../models/User.js";
import { verifyAccessToken } from "../utils/tokens.js";

function unauthorized(res) {
  return res.status(401).json({ error: { message: "Authentication required" } });
}

async function loadAuthenticatedUser(req, res, next, optional) {
  const authorization = req.get("authorization");
  if (!authorization && optional) return next();

  const match = authorization?.match(/^Bearer\s+([^\s]+)$/i);
  if (!match) return unauthorized(res);

  let payload;
  try {
    payload = verifyAccessToken(match[1]);
  } catch (error) {
    if (error.name === "TokenExpiredError" || error.name === "JsonWebTokenError") {
      return unauthorized(res);
    }
    return next(error);
  }

  if (typeof payload.sub !== "string" || !mongoose.isValidObjectId(payload.sub)) {
    return unauthorized(res);
  }

  try {
    const user = await User.findById(payload.sub).select("_id accountType");
    if (!user) return unauthorized(res);
    req.user = { id: user._id.toString(), accountType: user.accountType };
    return next();
  } catch (error) {
    return next(error);
  }
}

export function authenticate(req, res, next) {
  return loadAuthenticatedUser(req, res, next, false);
}

export function optionalAuthenticate(req, res, next) {
  return loadAuthenticatedUser(req, res, next, true);
}
