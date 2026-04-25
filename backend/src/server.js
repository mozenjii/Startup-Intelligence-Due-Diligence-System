const express = require('express');
const cors = require('cors');
require("dotenv").config();
const { getPool } = require("./db/sql");

const app = express();
const PORT = process.env.PORT || 5000;


app.use(cors());
app.use(express.json());

app.get("/api/health",(req,res) => {
    res.json({
        status: "ok",
        service: "Startup Intelligence backend"
    });
})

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

// app.get("/api/test1", async (req, res) => {
//     try {
//         const pool = await getPool();
//         const result = await pool.request().query("SELECT TOP 10 * FROM dbo.Startups");
//         res.json(result.recordset);
//     } catch (error) {
//         console.error("Database query error:", error);
//         res.status(500).json({ error: "Database query failed" });
//     }
// });

app.listen(PORT, () => {
  console.log(`Server is listening on http://localhost:${PORT}`);
});

