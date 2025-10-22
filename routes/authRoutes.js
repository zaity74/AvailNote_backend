
import express from 'express';
import { register,login } from '../controllers/Auth/authController.js';


const authRouter = express.Router();

authRouter.post('/register', register);
authRouter.post('/login', login);

export default authRouter;