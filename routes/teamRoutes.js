import express from 'express';
import { listAllTeams } from '../controllers/Teams/TeamController.js';

const teamRouter = express.Router();

teamRouter.get('/:leagueId/teams', listAllTeams);

export default teamRouter;