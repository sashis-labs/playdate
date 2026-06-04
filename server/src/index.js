require("dotenv").config({ path: require("path").resolve(__dirname, "../.env") });

const express = require("express");
const cors = require("cors");
const path = require("path");

const kidsRouter = require("./routes/kids");
const friendsRouter = require("./routes/friends");
const parksRouter = require("./routes/parks");
const checkinsRouter = require("./routes/checkins");
const availabilityRouter = require("./routes/availability");

const app = express();
const PORT = process.env.PORT || 3001;
const isProd = process.env.NODE_ENV === "production";

app.use(cors());
app.use(express.json());

// API routes
app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
app.use("/api/kids", kidsRouter);
app.use("/api/friends", friendsRouter);
app.use("/api/parks", parksRouter);
app.use("/api/checkins", checkinsRouter);
app.use("/api/availability", availabilityRouter);

// Static + SPA fallback (production only)
if (isProd) {
  const clientDist = path.join(__dirname, "../../client/dist");
  app.use(express.static(clientDist));
  app.get(/^(?!\/api).*/, (_req, res) => {
    res.sendFile(path.join(clientDist, "index.html"));
  });
}

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
