import User from "../../models/user/User.js";
import UserProfile from "../../models/user/UserProfile.js";
import Followed from "../../models/user/Followed.js";

/**
 * GET USER PROFILE (enrichi)
 */
export const getUserProfile = async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return res.status(401).json({ message: "Utilisateur non authentifié." });
    }

    // 🔎 Récupère le User + son profil associé
    const user = await User.findById(userId)
      .select("email role is_active createdAt")
      .lean();

    if (!user) {
      return res.status(404).json({ message: "Utilisateur introuvable." });
    }

    if (!user.is_active) {
      return res.status(403).json({ message: "Compte inactif ou suspendu." });
    }

    let profile = await UserProfile.findOne({ user_id: userId }).lean();

    // 🔧 Si le profil n'existe pas, on le crée
    if (!profile) {
      profile = await UserProfile.create({ user_id: userId });
      profile = profile.toObject();
    }

    // 🔢 Comptes de follow (players + teams)
    const [playerFollowCount, teamFollowCount] = await Promise.all([
      Followed.countDocuments({ user_id: userId, entity_type: "player" }),
      Followed.countDocuments({ user_id: userId, entity_type: "team" }),
    ]);

    // 🧩 Structure de la réponse enrichie
    const response = {
      id: userId,
      email: user.email,
      role: user.role,
      is_active: user.is_active,
      created_at: user.createdAt,
      profile: {
        avatar_url: profile.avatar_url || null,
        organization_name: profile.organization_name || null,
        organization_role: profile.organization_role || null,
        employee_count: profile.employee_count || null,
        phone: profile.phone || null,
        location: profile.location || null,
        bio: profile.bio || null,
        followed_players_count: playerFollowCount,
        followed_teams_count: teamFollowCount,
        updatedAt: profile.updatedAt,
      },
    };

    res.status(200).json({
      message: "Profil utilisateur récupéré avec succès.",
      data: response,
    });
  } catch (error) {
    console.error("❌ Erreur getUserProfile :", error);
    res.status(500).json({ message: "Erreur serveur", error: error.message });
  }
};
