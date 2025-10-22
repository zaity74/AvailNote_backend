
import User from "../../models/User/User.js";
import UserProfile from "../../models/User/UserProfile.js";
import { generateToken } from "../../services/auth/authService.js";

/**
 * REGISTER USER (sécurisé)
 */
export const register = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email et mot de passe requis." });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ message: "Cet email est déjà utilisé." });
    }

    const user = await User.create({
      email,
      password,
      role: "recruiter",
    });

    await UserProfile.create({ user_id: user._id });

    res.status(201).json({
      message: "Utilisateur créé avec succès.",
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("❌ Erreur register :", error);
    res.status(500).json({ message: "Erreur serveur", error: error.message });
  }
};


/**
 *  Connexion
 */
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select("+password");
    if (!user) {
      return res.status(401).json({ message: "Identifiants invalides." });
    }

    const valid = await user.comparePassword(password);
    if (!valid) {
      return res.status(401).json({ message: "Mot de passe incorrect." });
    }

    const token = generateToken(user);

    res.status(200).json({
      message: "Connexion réussie.",
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
      },
      token,
    });
  } catch (error) {
    console.error("❌ Erreur login :", error);
    res.status(500).json({ message: "Erreur serveur", error: error.message });
  }
};