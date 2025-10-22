import Team from "../../models/team/Team.js";
import Player from "../../models/player/Player.js";
import League from "../../models/league/League.js";

/**
 * Recherche globale par type unique (league par défaut)
 * Exemples :
 *   /api/search?q=paris&type=team
 *   /api/search?q=mbappe&type=player
 *   /api/search?q=france&type=nationality
 *   /api/search?q=midfielder&type=position
 *   /api/search?q=ligue       ← par défaut : league
 */
export const globalSearch = async (req, res) => {
  try {
    let { q, type } = req.query;

    if (!q || q.trim().length < 2) {
      return res.status(400).json({
        message: "Veuillez entrer au moins 2 caractères pour la recherche.",
      });
    }

    // Type par défaut : league
    const searchType = (type || "league").trim().toLowerCase();
    const regex = new RegExp(q.trim(), "i");

    let results = [];

    // -------------------------------
    // Recherche dans League (par défaut)
    // -------------------------------
    if (searchType === "league") {
      results = await League.find({ name: regex })
        .select("_id name country logo_url")
        .limit(10)
        .lean();

      results = results.map((l) => ({
        id: l._id,
        type: "league",
        name: l.name,
        country: l.country,
        logo_url: l.logo_url,
      }));
    }

    // -------------------------------
    // Recherche dans Team
    // -------------------------------
    else if (searchType === "team") {
      results = await Team.find({ name: regex })
        .select("_id name logo_url country")
        .limit(10)
        .lean();

      results = results.map((t) => ({
        id: t._id,
        type: "team",
        name: t.name,
        country: t.country,
        logo_url: t.logo_url,
      }));
    }

    // -------------------------------
    // Recherche de joueur par nom
    // -------------------------------
    else if (searchType === "player") {
      results = await Player.find({
        $or: [{ first_name: regex }, { last_name: regex }],
      })
        .select("_id first_name last_name position nationality image_url")
        .limit(10)
        .lean();

      results = results.map((p) => ({
        id: p._id,
        type: "player",
        name: `${p.first_name} ${p.last_name}`,
        position: p.position,
        nationality: p.nationality,
        image_url: p.image_url,
      }));
    }

    // -------------------------------
    // Recherche par position
    // -------------------------------
    else if (searchType === "position") {
      results = await Player.find({
        position: new RegExp(`^${q.trim()}$`, "i"),
      })
        .select("_id first_name last_name position nationality image_url")
        .limit(20)
        .lean();

      results = results.map((p) => ({
        id: p._id,
        type: "player",
        name: `${p.first_name} ${p.last_name}`,
        position: p.position,
        nationality: p.nationality,
        image_url: p.image_url,
      }));
    }

    // -------------------------------
    // Recherche par nationalité
    // -------------------------------
    else if (searchType === "nationality") {
      results = await Player.find({
        nationality: new RegExp(`^${q.trim()}$`, "i"),
      })
        .select("_id first_name last_name position nationality image_url")
        .limit(20)
        .lean();

      results = results.map((p) => ({
        id: p._id,
        type: "player",
        name: `${p.first_name} ${p.last_name}`,
        position: p.position,
        nationality: p.nationality,
        image_url: p.image_url,
      }));
    }

    // -------------------------------
    // Type non reconnu
    // -------------------------------
    else {
      return res.status(400).json({
        message: `Type "${searchType}" invalide. Types possibles : league, team, player, position, nationality.`,
      });
    }

    // -------------------------------
    // Réponse finale
    // -------------------------------
    if (results.length === 0) {
      return res.status(404).json({
        message: `Aucun résultat trouvé pour "${q}" dans ${searchType}.`,
      });
    }

    res.status(200).json({
      query: q,
      type: searchType,
      total: results.length,
      data: results,
    });
  } catch (error) {
    console.error("❌ Erreur globalSearch :", error);
    res.status(500).json({
      message: "Erreur serveur",
      error: error.message,
    });
  }
};
