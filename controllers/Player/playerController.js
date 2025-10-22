import Match from "../../models/Match/Match.js";
import Team from "../../models/Team/Team.js";
import PlayerContract from "../../models/Player/PlayerContract.js";
import Player from "../../models/Player/Player.js";
import TeamSeason from "../../models/Team/TeamSeason.js";
import PlayerGlobalStats from "../../models/Player/PlayerGobalStats.js";




/**
 * GET PLAYER FULL DETAILS
 * - Détails du joueur
 * - Informations de contrat (équipe + période)
 * - Statistiques globales
 * - 3 derniers matchs de l’équipe du joueur
 */
export const getPlayerFullDetails = async (req, res) => {
  try {
    const { playerId } = req.params;

    // -------------------------------
    // 1️⃣ Vérification du joueur
    // -------------------------------
    const player = await Player.findById(playerId).lean();
    if (!player) {
      return res.status(404).json({ message: `Joueur avec l'ID ${playerId} introuvable.` });
    }

    // -------------------------------
    // 2️⃣ Récupération du contrat (équipe actuelle)
    // -------------------------------
    const contract = await PlayerContract.findOne({ player_id: player._id })
      .populate({
        path: "team_id",
        select: "name logo_url country",
      })
      .populate({
        path: "team_season_id",
        select: "league_season_id",
        populate: {
          path: "league_season_id",
          select: "name year_start",
        },
      })
      .sort({ end_date: -1 }) // dernier contrat en premier
      .lean();

    let teamInfo = null;
    if (contract?.team_id) {
      teamInfo = {
        id: contract.team_id._id,
        name: contract.team_id.name,
        logo_url: contract.team_id.logo_url,
        country: contract.team_id.country,
        start_date: contract.start_date,
        end_date: contract.end_date,
        wages: contract.wages || null,
        league: contract.team_season_id?.league_season_id?.name || null,
        league_year: contract.team_season_id?.league_season_id?.year_start || null,
      };
    }

    // -------------------------------
    // 3️⃣ Statistiques globales
    // -------------------------------
    const stats = await PlayerGlobalStats.findOne({
      player_id: player._id,
    })
      .populate({
        path: "league_season_id",
        select: "name year_start",
      })
      .lean();

    const globalStats = stats
      ? {
          league: stats.league_season_id?.name,
          year_start: stats.league_season_id?.year_start,
          appearances: stats.appearances,
          starts: stats.starts,
          minutes: stats.minutes,
          goals: stats.goals,
          assists: stats.assists,
          shots: stats.shots,
          shots_on_target: stats.shots_on_target,
          xg: stats.xg,
          npxg: stats.npxg,
          xag: stats.xag,
          sca: stats.sca,
          gca: stats.gca,
          yellow_cards: stats.yellow_cards,
          red_cards: stats.red_cards,
        }
      : null;

    // -------------------------------
    // 4️⃣ Derniers matchs de son équipe
    // -------------------------------
    let lastMatches = [];
    if (contract?.team_season_id) {
      const matches = await Match.find({
        $or: [
          { home_team_season_id: contract.team_season_id._id },
          { away_team_season_id: contract.team_season_id._id },
        ],
        home_score: { $ne: null },
        away_score: { $ne: null },
      })
        .select(
          "match_date home_team_season_id away_team_season_id home_team_name away_team_name home_score away_score status venue_name round"
        )
        .sort({ match_date: -1 })
        .limit(3)
        .lean();

      // Récupérer les logos et ids des équipes
      const teamSeasonIds = [
        ...new Set([
          ...matches.map((m) => m.home_team_season_id?.toString()).filter(Boolean),
          ...matches.map((m) => m.away_team_season_id?.toString()).filter(Boolean),
        ]),
      ];

      const teamSeasons = await TeamSeason.find({ _id: { $in: teamSeasonIds } })
        .populate({ path: "team_id", select: "name logo_url" })
        .lean();

      const teamMap = new Map();
      teamSeasons.forEach((ts) => {
        teamMap.set(ts._id.toString(), {
          id: ts.team_id?._id,
          name: ts.team_id?.name,
          logo_url: ts.team_id?.logo_url,
        });
      });

      lastMatches = matches.map((m) => ({
        match_date: m.match_date,
        round: m.round,
        venue_name: m.venue_name,
        home_team: {
          id: teamMap.get(m.home_team_season_id?.toString())?.id || null,
          name:
            m.home_team_name ||
            teamMap.get(m.home_team_season_id?.toString())?.name ||
            null,
          logo_url: teamMap.get(m.home_team_season_id?.toString())?.logo_url || null,
          score: m.home_score,
        },
        away_team: {
          id: teamMap.get(m.away_team_season_id?.toString())?.id || null,
          name:
            m.away_team_name ||
            teamMap.get(m.away_team_season_id?.toString())?.name ||
            null,
          logo_url: teamMap.get(m.away_team_season_id?.toString())?.logo_url || null,
          score: m.away_score,
        },
      }));
    }

    // -------------------------------
    // 5️⃣ Réponse finale
    // -------------------------------
    const response = {
      meta: {
        player: `${player.first_name} ${player.last_name}`,
        position: player.position,
        nationality: player.nationality,
        age: player.age,
      },
      data: {
        id: player._id,
        first_name: player.first_name,
        last_name: player.last_name,
        position: player.position,
        nationality: player.nationality,
        age: player.age,
        image_url: player.image_url,
        footed: player.footed,
        team: teamInfo,
        stats: globalStats,
        last_matches: lastMatches,
      },
    };

    res.status(200).json(response);
  } catch (error) {
    console.error("❌ Erreur getPlayerFullDetails :", error);
    res.status(500).json({ message: "Erreur serveur", error: error.message });
  }
};
