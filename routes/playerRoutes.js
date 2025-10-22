import express from 'express';
import { getPlayerFullDetails } from '../controllers/Player/playerController.js';
// 💡 Assurez-vous que le chemin vers votre contrôleur est correct


const playerRouter = express.Router();

/**
 * Endpoint pour récupérer les détails complets d'un joueur, y compris contrat, 
 * statistiques globales et derniers matchs de l'équipe.
 * URL complète : /api/players/:playerId
 */
playerRouter.get('/:playerId', getPlayerFullDetails);

export default playerRouter;
