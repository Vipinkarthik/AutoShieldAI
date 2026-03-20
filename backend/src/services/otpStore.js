const crypto = require("crypto");

const sessions = new Map();
const TTL_MS = 5 * 60 * 1000;

const cleanupExpired = () => {
  const now = Date.now();
  for (const [id, session] of sessions.entries()) {
    if (session.expiresAt <= now) sessions.delete(id);
  }
};

setInterval(cleanupExpired, 60 * 1000).unref();

const createOtpSession = (phone) => {
  cleanupExpired();
  const sessionId = crypto.randomUUID();
  const otp = `${Math.floor(100000 + Math.random() * 900000)}`;

  sessions.set(sessionId, {
    phone,
    otp,
    verified: false,
    expiresAt: Date.now() + TTL_MS,
    attempts: 0
  });

  return {
    sessionId,
    otp,
    expiresInSeconds: Math.floor(TTL_MS / 1000)
  };
};

const verifyOtp = ({ sessionId, phone, otp }) => {
  cleanupExpired();
  const session = sessions.get(sessionId);
  if (!session) return { ok: false, message: "OTP session expired or invalid." };

  if (session.phone !== phone) {
    return { ok: false, message: "Phone mismatch for OTP session." };
  }

  session.attempts += 1;
  if (session.attempts > 5) {
    sessions.delete(sessionId);
    return { ok: false, message: "Too many OTP attempts." };
  }

  if (session.otp !== otp) {
    return { ok: false, message: "Invalid OTP." };
  }

  session.verified = true;
  sessions.set(sessionId, session);
  return { ok: true };
};

const isSessionVerified = ({ sessionId, phone }) => {
  cleanupExpired();
  const session = sessions.get(sessionId);
  if (!session) return false;
  return session.phone === phone && session.verified;
};

const consumeSession = (sessionId) => {
  sessions.delete(sessionId);
};

module.exports = {
  createOtpSession,
  verifyOtp,
  isSessionVerified,
  consumeSession
};
