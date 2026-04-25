const jwt = require("jsonwebtoken");
const sql = require("mssql");
const { getPool } = require("../db/sql");

const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        message: "Username and password are required",
      });
    }

    const pool = await getPool();

    const result = await pool
      .request()
      .input("username", sql.VarChar, username)
      .input("password", sql.VarChar, password)
      .execute("usp_getuser");

    if (result.recordset.length === 0) {
      return res.status(401).json({
        message: "Invalid username or password",
      });
    }

    const user = result.recordset[0];

    const token = jwt.sign(
      {
        user_id : user.user_id,
        username: user.username,
        role: user.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1h",
      }
    );

    res.json({
      message: "Login successful",
      token,
      user: {
        user_id: user.user_id,
        username: user.username,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login error:", error);

    res.status(500).json({
      message: "Login failed",
    });
  }
};

module.exports = {
  login,
};