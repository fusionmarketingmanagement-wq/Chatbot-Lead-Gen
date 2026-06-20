import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { Lead } from "./src/types";

// In-memory data store for lead submissions
const leadsCache: Lead[] = [
  {
    id: "lead-1",
    companySize: "11 - 50 employees",
    budget: "$10,000 - $50,000",
    challenges: "Finding qualified B2B leads and scaling outbound customer acquisition systems efficiently.",
    submittedAt: new Date(Date.now() - 3600000 * 24 * 2).toISOString(), // 2 days ago
  },
  {
    id: "lead-2",
    companySize: "Just me (1)",
    budget: "Under $10,000",
    challenges: "Automating customer onboarding and streamlining database administration without dedicated engineering staff.",
    submittedAt: new Date(Date.now() - 3600000 * 5).toISOString(), // 5 hours ago
  }
];

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware for parsing JSON requests
  app.use(express.json());

  // API Routes
  app.get("/api/leads", (req, res) => {
    // Return leads sorted with newest first
    const sortedLeads = [...leadsCache].sort(
      (a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
    );
    res.json(sortedLeads);
  });

  app.post("/api/submit-lead", (req, res) => {
    const { companySize, budget, challenges } = req.body;

    // Simple validation
    if (!companySize || !budget || !challenges) {
      return res.status(400).json({
        error: "Missing required fields. Please ensure company size, budget, and challenges are provided.",
      });
    }

    const newLead: Lead = {
      id: `lead-${Date.now()}`,
      companySize: String(companySize).trim(),
      budget: String(budget).trim(),
      challenges: String(challenges).trim(),
      submittedAt: new Date().toISOString(),
    };

    leadsCache.push(newLead);
    console.log(`[Server] New lead successfully recorded:`, newLead);

    return res.status(201).json({
      success: true,
      message: "Lead information successfully saved on the server.",
      lead: newLead,
    });
  });

  // Serve Vite client app
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Server] Server successfully booted and listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("[ServerError] Critical failure starting full-stack server:", err);
});
