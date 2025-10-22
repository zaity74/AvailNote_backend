import express from 'express';
import { getLeagueFullDetails } from '../controllers/Teams/TeamController.js';

const leagueRouter = express.Router();

leagueRouter.get('/:leagueId/details', getLeagueFullDetails);

export default leagueRouter;