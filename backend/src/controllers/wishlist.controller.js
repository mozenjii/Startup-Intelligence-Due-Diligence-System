const sql = require("mssql");
const { getPool } = require("../db/sql");

const {
  getWishlist,
  addToWishlist,
  updateWishlistNote,
  removeFromWishlist,
} = require("../queries/wishlist.queries");

const getUserId = (req) => req.user && req.user.user_id;

const listWishlist = async (req, res) => {
  try {
    const userId = getUserId(req);

    if (!userId) {
      return res.status(401).json({ message: "User not authenticated" });
    }

    const pool = await getPool();
    const result = await pool.request().input("user_id", sql.Int, userId).execute(getWishlist);

    res.json({
      data: result.recordset,
      message: "Wishlist retrieved successfully",
    });
  } catch (error) {
    console.error("Wishlist list error:", error);
    res.status(500).json({ message: "Failed to fetch wishlist" });
  }
};

const addWishlistItem = async (req, res) => {
  try {
    const userId = getUserId(req);
    const { startup_id, notes } = req.body;

    if (!userId) {
      return res.status(401).json({ message: "User not authenticated" });
    }

    if (!startup_id || !Number.isFinite(Number(startup_id))) {
      return res.status(400).json({ message: "Valid startup_id is required" });
    }

    const pool = await getPool();
    const result = await pool
      .request()
      .input("user_id", sql.Int, userId)
      .input("startup_id", sql.BigInt, Number(startup_id))
      .input("notes", sql.NVarChar(500), notes || null)
      .execute(addToWishlist);

    res.status(201).json({
      data: result.recordset[0] || null,
      message: "Wishlist item saved successfully",
    });
  } catch (error) {
    console.error("Wishlist add error:", error);
    res.status(500).json({ message: "Failed to add wishlist item" });
  }
};

const updateWishlistItem = async (req, res) => {
  try {
    const userId = getUserId(req);
    const startupId = Number(req.params.startupId);
    const { notes } = req.body;

    if (!userId) {
      return res.status(401).json({ message: "User not authenticated" });
    }

    if (!Number.isFinite(startupId)) {
      return res.status(400).json({ message: "Valid startup id is required" });
    }

    if (notes === undefined) {
      return res.status(400).json({ message: "notes is required" });
    }

    const pool = await getPool();
    const result = await pool
      .request()
      .input("user_id", sql.Int, userId)
      .input("startup_id", sql.BigInt, startupId)
      .input("notes", sql.NVarChar(500), notes)
      .execute(updateWishlistNote);

    res.json({
      data: result.recordset[0] || null,
      message: "Wishlist note updated successfully",
    });
  } catch (error) {
    console.error("Wishlist update error:", error);
    res.status(500).json({ message: "Failed to update wishlist item" });
  }
};

const deleteWishlistItem = async (req, res) => {
  try {
    const userId = getUserId(req);
    const startupId = Number(req.params.startupId);

    if (!userId) {
      return res.status(401).json({ message: "User not authenticated" });
    }

    if (!Number.isFinite(startupId)) {
      return res.status(400).json({ message: "Valid startup id is required" });
    }

    const pool = await getPool();
    const result = await pool
      .request()
      .input("user_id", sql.Int, userId)
      .input("startup_id", sql.BigInt, startupId)
      .execute(removeFromWishlist);

    res.json({
      data: result.recordset[0] || null,
      message: "Wishlist item removed successfully",
    });
  } catch (error) {
    console.error("Wishlist delete error:", error);
    res.status(500).json({ message: "Failed to remove wishlist item" });
  }
};

module.exports = {
  listWishlist,
  addWishlistItem,
  updateWishlistItem,
  deleteWishlistItem,
};
