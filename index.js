import express from "express";
import http from "http";
import dotenv from "dotenv";
import cors from "cors";
import mongoose from "mongoose"; // Ajout de mongoose pour gérer la connexion ici

import { registerModels } from "./models/registerModels.js";

// ROUTER IMPORTS
import leagueRouter from "./routes/leaguesRoutes.js";
import authRouter from "./routes/authRoutes.js";
import teamRouter from "./routes/teamRoutes.js";
import playerRouter from "./routes/playerRoutes.js";
import reportRouter from "./routes/reportRoutes.js";

// ... (autres routeurs) ...

// Charger les variables d'environnement
const envFile = process.env.NODE_ENV ? `.env.${process.env.NODE_ENV}` : ".env.local";
dotenv.config({ path: envFile });

const app = express();

// Middlewares
app.use(express.json());

// ---------------------------------
// 💡 CONFIGURATION CORS RÉ-INSÉRÉE
// ---------------------------------
const allowedOrigins = [
  "http://localhost:5173",
  "https://socialmedy.netlify.app",
  "https://socialmediayy.netlify.app",
];

const corsOptions = {
  origin: function (origin, callback) {
    // Permet l'accès si l'origine est dans la liste ou si l'appel vient du même serveur/outil (pas d'origine)
    if (allowedOrigins.indexOf(origin) !== -1 || !origin) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  methods: "GET,POST,PUT,DELETE",
  allowedHeaders: "Content-Type,Authorization",
  credentials: true,
};

app.use(cors(corsOptions));
// ---------------------------------


// ===========================================
// FONCTION DE DÉMARRAGE SYNCHRONE (CORRECTION EADDRINUSE)
// ===========================================

async function startServer() {
    try {
        const port = process.env.PORT || 4080; // Utilisation du port 4080 (ou celui de l'env)
        const ip = "0.0.0.0";
        
        // 1. Connexion à la base de données (Assurez-vous que MONGO_URI est correct et contient /avail_note)
        await mongoose.connect(process.env.MONGO_URI, { dbName: 'avail_note' });
        console.log("✅ MongoDB Atlas connecté.");

        // 2. Enregistrement des modèles
        //await registerModels(); 
        
        // 3. Définition des routes
        app.use("/api/auth", authRouter);
        app.use("/api/leagues", leagueRouter);
        app.use("/api/teams", teamRouter);
        app.use("/api/players", playerRouter);
        app.use("/api/reports", reportRouter);
        // ... (autres routes) ...
        

        // 4. Démarrage du serveur (UNIQUEMENT APRÈS la connexion DB)
        const server = http.createServer(app);
        server.listen(port, ip, () => {
            console.log(`🚀 Serveur démarré sur http://${ip}:${port}`);
        });

    } catch (error) {
        console.error("❌ Échec de la connexion ou du démarrage :", error.message);
        // Arrêter le processus en cas d'erreur fatale (évite la boucle de redémarrage bloquante)
        process.exit(1); 
    }
}

// Lancement unique de la fonction de démarrage
startServer();