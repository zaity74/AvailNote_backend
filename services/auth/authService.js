import jwt from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();

/**
 * Génère un JWT sécurisé pour un utilisateur
 */
export const generateToken = (user) => {
  const payload = {
    id: user._id,
    role: user.role,
    email: user.email,
  };

  const token = jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: "7d", // expiration du token
    algorithm: "HS256",
  });

  return token;
};
