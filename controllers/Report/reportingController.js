import { spawn } from "child_process";
import path from "path";
import { fileURLToPath } from "url";

// Importation de getMetricsByPosition (vérifiez le chemin correct)
import Team from "../../models/Team/Team.js";
import PlayerContract from "../../models/Player/PlayerContract.js";
import Player from "../../models/Player/Player.js";
import Reporting from "../../models/Report/Reporting.js";
import { getMetricsByPosition } from "../../utils/getMetricsByPosition.js";
import TeamSeason from "../../models/Team/TeamSeason.js";
import PlayerGlobalStats from "../../models/Player/PlayerGobalStats.js";


// 🚨 CORRECTION POUR __dirname EN ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 💡 CORRECTION DU CHEMIN PYTHON : Calcul dynamique du chemin absolu
// Remonte de 3 niveaux (controllers -> ... -> racine du projet)
const PROJECT_ROOT = path.resolve(__dirname, '..', '..', '..'); 
const PYTHON_SCRIPT_PATH = path.join(PROJECT_ROOT, 'Backend_PY', 'test.py');

// ====================================================================
// ✅ CORRECTION MAJEURE: CHEMIN VERS PYTHON DANS L'ENVIRONNEMENT VIRTUEL
// ====================================================================
// Le chemin d'accès au binaire Python dans votre venv (supposé se trouver dans Backend_PY/venv)
const VENV_PYTHON_EXECUTABLE = path.join(PROJECT_ROOT, 'Backend_PY', 'venv', 'bin', 'python');

// =============================================================
// ============      GÉNÉRATION DU RAPPORT IA      ==============
// =============================================================
export const generateReport = async (req, res) => {
  try {
    // Vérification du token utilisateur
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ message: "Utilisateur non authentifié" });

    const { player_id, notes: recruiterNotes } = req.body;
    if (!player_id) return res.status(400).json({ message: "player_id manquant" });

    // Récupération des données du joueur, du club et des statistiques (Logique conservée)
    const player = await Player.findById(player_id);
    if (!player) return res.status(404).json({ message: "Joueur introuvable" });

    const teamSeason = await PlayerContract.findOne({ player_id: player._id }).populate("team_id");
    if (!teamSeason || !teamSeason.team_id)
      return res.status(404).json({ message: "Équipe introuvable pour ce joueur" });

    const team = await Team.findById(teamSeason.team_id);
    if (!team) return res.status(404).json({ message: "Équipe introuvable" });

    const stats = await PlayerGlobalStats.findOne({ player_id });
    const rawStats = stats ? stats.toObject() : {};
    
    // =========================================================
    // === LOGIQUE DE FILTRAGE DES KPI BRUTS POUR L'IA =========
    // =========================================================
    const kpisForAI = {};
    const kpisForDB = [];

    const STATS_TO_INCLUDE = [
      "appearances",
      "starts",
      "minutes",
      "goals",
      "assists",
      "shots",
      "shots_on_target",
      "xg",
      "npxg",
      "xag",
      "sca",
      "gca",
      "yellow_cards",
      "red_cards",
    ];

    for (const key of STATS_TO_INCLUDE) {
      const value = rawStats[key];
      if (typeof value === "number" && !isNaN(value)) {
        const formattedValue =
          key === "xg" || key === "npxg" || key === "xag" ? value.toFixed(2) : value;

        kpisForAI[key] = formattedValue;

        kpisForDB.push({
          name: key,
          value:
            key === "xg" || key === "npxg" || key === "xag"
              ? parseFloat(formattedValue)
              : value,
          unit: "",
        });
      }
    }

    // Construction dynamique des notes selon le poste
    const metricsTemplate = getMetricsByPosition(player.position);

    if (!metricsTemplate || !metricsTemplate.notes) {
      throw new Error(`Configuration de métriques manquante pour la position : ${player.position}.`);
    }

    const expectedMetrics = metricsTemplate.notes;
    const structuredNotes = {};

    // Construction des notes structurées
    for (const [category, metricNames] of Object.entries(expectedMetrics)) {
      structuredNotes[category] = {};

      metricNames.forEach((metric) => {
        const providedValue = recruiterNotes?.[category]?.[metric];

        // Validation stricte des entrées
        if (providedValue !== undefined) {
          if (typeof providedValue !== "number" || providedValue < 1 || providedValue > 5) {
            const safeValue =
              providedValue !== null && typeof providedValue === "object"
                ? JSON.stringify(providedValue)
                : String(providedValue);

            throw new Error(
              `Valeur invalide pour ${category}.${metric} : ${safeValue}. La note doit être un nombre entre 1 et 5.`
            );
          }

          structuredNotes[category][metric] = providedValue;
        } else {
          structuredNotes[category][metric] = 3; // Valeur par défaut si non noté
        }
      });
    }

    // =========================================================
    // === LANCEMENT DU SCRIPT PYTHON ==========================
    // =========================================================
    // 🚨 Utilisation du chemin absolu dynamique
    const pythonScript = PYTHON_SCRIPT_PATH; 
    
    console.log(`🐍 Tentative d'exécution de Python: ${pythonScript}`);
    // Affichage de l'exécutable utilisé pour le débogage
    console.log(`🐍 Utilisant l'exécutable: ${VENV_PYTHON_EXECUTABLE}`);

    const args = [
      pythonScript,
      "--club",
      team.name,
      "--player_name",
      `${player.first_name} ${player.last_name}`,
      "--position",
      player.position,
      "--notes",
      JSON.stringify(structuredNotes),
      "--kpis",
      JSON.stringify(kpisForAI),
      "--logo_url",
      team.logo_url || "",
      "--color",
      JSON.stringify(team.color_rgb || [0, 90, 190]),
    ];

    // 🛑 CORRECTION ICI : Utilisation du chemin absolu du Python du venv
    const py = spawn(VENV_PYTHON_EXECUTABLE, args); 
    let output = "";

    py.stdout.on("data", (data) => (output += data.toString()));
    // 💡 Affichage de l'erreur pour un meilleur débogage
    py.stderr.on("data", (err) => console.error("🐍 Python error (stderr):", err.toString()));

    py.on("close", async (code) => {
      if (code !== 0) {
        console.error(`🐍 Script Python terminé avec code d'erreur ${code}. Sortie complète:\n${output}`); 
        return res
          .status(500)
          .json({ message: `Erreur lors de l'exécution du script Python. Code: ${code}.` });
      }

      try {
        console.log("🐍 Sortie brute du script Python:\n", output);

        // Extraction du chemin du PDF
        const match = output.match(/Rapport généré : (.*\.pdf)/);
        const pdf_path = match ? match[1].trim() : null;

        const ai_report_text = output
          .split("###REPORT_START###")[1]
          ?.split("###REPORT_END###")[0]
          ?.trim();

        if (!pdf_path) {
          console.error(
            "❌ Échec de l'extraction du chemin du PDF. Le script Python n'a pas retourné 'Rapport généré : ...'"
          );
        }

        const report = await Reporting.create({
          player_id: player._id,
          author_id: userId,
          team_id: team._id,
          club_name: team.name,
          logo_url: team.logo_url,
          color_rgb: team.color_rgb,
          position: player.position,
          notes: structuredNotes,
          kpis: kpisForDB,
          ai_report_text,
          pdf_path, 
        });

        res.status(201).json({
          message: "✅ Rapport généré avec succès",
          report,
          pdf_url: pdf_path ? `/reports/${path.basename(pdf_path)}` : null,
        });
      } catch (saveErr) {
        console.error("❌ Erreur sauvegarde Reporting:", saveErr);
        res.status(500).json({ message: "Erreur lors de la sauvegarde du rapport" });
      }
    });
  } catch (err) {
    console.error("❌ Erreur generateReport:", err);

    const errorMessage = err.message || "Erreur interne lors de la génération du rapport.";
    const statusCode =
      err.message &&
      (err.message.includes("Valeur invalide") || err.message.includes("Configuration de métriques"))
        ? 400
        : 500;

    res.status(statusCode).json({ message: errorMessage });
  }
};