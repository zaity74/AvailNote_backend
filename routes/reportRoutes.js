
import express from 'express';
// 💡 Assurez-vous que le chemin vers votre contrôleur est correct (ex: 'controllers/Report/reportController.js')
import { generateReport } from '../controllers/Report/reportingController.js';
import { verifyToken } from '../middlewares/authMiddleware.js';




const reportRouter = express.Router();

reportRouter.post('/generate', verifyToken, generateReport); // POST car cela crée un nouveau rapport

export default reportRouter;