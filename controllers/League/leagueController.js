import Team_season from "../../../models/team/Team_season.js";
import League_season from "../../../models/league/League_season.js";
import Team from "../../../models/team/Team.js";
import League from "../../../models/league/League.js";
import League_standing from "../../../models/league/League_standing.js";

/**
 * GET LEAGUE DETAILS (avec structure JSON normalisée)
 * - Affiche les équipes associées à une ligue (depuis l’ID)
 * - Trie et pagine les équipes
 * - Ajoute le classement (League_standing)
 */
export const getLeagueFullDetails = async (req, res) => {
  try {
    const { leagueId } = req.params;
    const { sort = "asc", page = 1, limit = 50 } = req.query;

    // -------------------------------
    // 1️⃣ Validation de la ligue
    // -------------------------------
    const league = await League.findById(leagueId);
    if (!league) {
      return res
        .status(404)
        .json({ message: `Ligue avec l'ID ${leagueId} introuvable.` });
    }

    // -------------------------------
    // 2️⃣ Récupération des saisons associées
    // -------------------------------
    const leagueSeasons = await League_season.find({ league_id: league._id })
      .select("_id name year_start");

    if (leagueSeasons.length === 0) {
      return res.status(404).json({
        message: `Aucune saison trouvée pour la ligue "${league.name}".`,
      });
    }

    // Saison la plus récente
    const latestSeason = leagueSeasons.reduce((latest, current) => {
      return current.year_start > (latest.year_start || 0) ? current : latest;
    }, {});

    const leagueSeasonIds = leagueSeasons.map((ls) => ls._id);

    // -------------------------------
    // 3️⃣ Récupération des TeamSeason liées
    // -------------------------------
    const teamSeasons = await Team_season.find({
      league_season_id: { $in: leagueSeasonIds },
    }).select("team_id league_season_id");

    const teamIds = teamSeasons.map((ts) => ts.team_id);

    if (teamIds.length === 0) {
      return res.status(404).json({
        message: `Aucune équipe trouvée pour la ligue "${league.name}".`,
      });
    }

    // -------------------------------
    // 4️⃣ Pagination + tri
    // -------------------------------
    const sortOrder = sort === "desc" ? -1 : 1;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const limitVal = parseInt(limit);

    // -------------------------------
    // 5️⃣ Récupération des équipes
    // -------------------------------
    const [teams, total] = await Promise.all([
      Team.find({ _id: { $in: teamIds } })
        .sort({ name: sortOrder })
        .skip(skip)
        .limit(limitVal),
      Team.countDocuments({ _id: { $in: teamIds } }),
    ]);

    const formattedTeams = teams.map((team) => {
      const leagues = teamSeasons
        .filter((ts) => ts.team_id.toString() === team._id.toString())
        .map((ts) => {
          const leagueSeason = leagueSeasons.find(
            (ls) => ls._id.toString() === ts.league_season_id.toString()
          );
          return leagueSeason
            ? { name: leagueSeason.name, year_start: leagueSeason.year_start }
            : null;
        })
        .filter(Boolean);

      return {
        id: team._id,
        name: team.name,
        country: team.country || null,
        logo_url: team.logo_url || null,
        leagues,
      };
    });

    // -------------------------------
    // 6️⃣ Classement (League_standing)
    // -------------------------------
    const standingsRaw = await League_standing.find({
    league_season_id: latestSeason._id,
    })
    .populate({
        path: "team_season_id",
        populate: { path: "team_id", select: "name logo_url" },
    })
    .select("rank points goals_diff wins draws losses gf ga played")
    .sort({ rank: 1 }); // ✅ Trie par rang croissant (du 1er au dernier)

    const standings = standingsRaw.map((s) => ({
      rank: s.rank,
      points: s.points,
      goals_diff: s.goals_diff,
      wins: s.wins,
      draws: s.draws,
      losses: s.losses,
      gf: s.gf,
      ga: s.ga,
      played: s.played,
      team: {
        id: s.team_season_id?.team_id?._id || null,
        name: s.team_season_id?.team_id?.name || "Inconnu",
        logo_url: s.team_season_id?.team_id?.logo_url || null,
      },
    }));

    // -------------------------------
    // 7️⃣ Réponse finale
    // -------------------------------
    res.status(200).json({
      meta: {
        league: league.name,
        latest_season: latestSeason.name,
        year_start: latestSeason.year_start,
        pagination: {
          total,
          page: parseInt(page),
          limit: limitVal,
          totalPages: Math.ceil(total / limitVal),
        },
      },
      data: {
        teams: formattedTeams,
        standings,
      },
    });
  } catch (error) {
    console.error("❌ Erreur getLeagueFullDetails :", error);
    res.status(500).json({ message: "Erreur serveur", error: error.message });
  }
};
