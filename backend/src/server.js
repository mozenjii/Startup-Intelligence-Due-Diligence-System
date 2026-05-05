const express = require('express');
const cors = require('cors');
require("dotenv").config();
const { getPool } = require("./db/sql");
const authRoutes = require("./routes/auth.routes");
const marketRoutes = require("./routes/market.routes");
const dealSourcingRoutes = require("./routes/dealSourcing.routes");
const diligenceRoutes = require("./routes/diligence.routes");
const fundraisingRoutes = require("./routes/fundraising.routes");
const startupRoutes = require("./routes/startup.routes");
const benchmarkingRoutes = require("./routes/benchmarking.routes");
const networkingRoutes = require("./routes/networking.routes");
const portfolioRoutes = require("./routes/portfolio.routes");
const exitsRoutes = require("./routes/exits.routes");
const adminRoutes = require("./routes/admin.routes");
const wishlistRoutes = require("./routes/wishlist.routes");
const detailsRoutes = require("./routes/details.routes");
const authMiddleware = require("./middleware/auth.middleware");
const roleMiddleware = require("./middleware/role.middleware");

const app = express();
const PORT = process.env.PORT || 5000;


app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/market", marketRoutes);
app.use("/api/deal-sourcing", dealSourcingRoutes);
app.use("/api/diligence", diligenceRoutes);
app.use("/api/fundraising", fundraisingRoutes);
app.use("/api/startups", startupRoutes);
app.use("/api/benchmarking", benchmarkingRoutes);
app.use("/api/networking", networkingRoutes);
app.use("/api/portfolio", portfolioRoutes);
app.use("/api/exits", exitsRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/wishlist", wishlistRoutes);
app.use("/api/details", detailsRoutes);

app.get("/api/health",(req,res) => {
    res.json({
        status: "ok",
        service: "Startup Intelligence backend"
    });
})

app.get("/api/protected-test", authMiddleware, (req, res) => {
  res.json({
    message: "You accessed a protected route",
    user: req.user,
  });
});

app.get("/api/db-test", async (req, res) => {
  try {
    const pool = await getPool();
    const result = await pool.request().query("SELECT 1 AS connected");

    res.json({
      status: "database connected",
      result: result.recordset,
    });
  } catch (error) {
    res.status(500).json({
      status: "database connection failed",
      message: error.message,
    });
  }
});

app.get("/api/admin-test", authMiddleware, roleMiddleware("admin"), (req, res) => {
  res.json({
    message: "Admin route accessed",
    user: req.user,
  });
});


app.listen(PORT, () => {
  console.log(`Server is listening on http://localhost:${PORT}`);
});

