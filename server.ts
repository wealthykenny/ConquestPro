import express from "express";
import { createServer as createViteServer } from "vite";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { commitToGithub, getAllFiles } from "./githubService.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Ensure GQ directory exists
  const gqDir = path.join(__dirname, "GQ");
  if (!fs.existsSync(gqDir)) {
    fs.mkdirSync(gqDir);
  }

  // API Routes
  app.post("/api/save-result", (req, res) => {
    try {
      const { userId, result } = req.body;
      const fileName = `result_${userId || Date.now()}.json`;
      const filePath = path.join(gqDir, fileName);
      
      fs.writeFileSync(filePath, JSON.stringify(result, null, 2));
      res.json({ success: true, path: filePath });
    } catch (error) {
      console.error("Error saving result:", error);
      res.status(500).json({ error: "Failed to save result" });
    }
  });

  // GitHub Commit Endpoint
  app.post("/api/github/commit", async (req, res) => {
    const { token, owner, repo, branch, message } = req.body;

    if (!token || !owner || !repo || !branch) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    try {
      const allFilePaths = getAllFiles(__dirname);
      const filesToCommit = allFilePaths.map((filePath) => ({
        path: path.relative(__dirname, filePath),
        content: fs.readFileSync(filePath, "utf-8"),
      }));

      const result = await commitToGithub(token, owner, repo, branch, message || "Sync from Con-Quest", filesToCommit);
      res.json(result);
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Mock APK Build Endpoint
  app.post("/api/build-apk", (req, res) => {
    // In a real environment, this would trigger a build pipeline (e.g., Capacitor)
    // For this demo, we'll provide a "genius" path forward.
    setTimeout(() => {
      res.json({ 
        success: true, 
        message: "Con-Quest Build Engine: To generate a real APK, use the GitHub Commit feature above. Once committed, you can enable a GitHub Action (e.g., using Capacitor) to automatically build and deliver your signed Android package directly to your device.",
        downloadUrl: "#" 
      });
    }, 3000);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
