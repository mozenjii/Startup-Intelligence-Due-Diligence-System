const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/auth.middleware");

const {
  listWishlist,
  addWishlistItem,
  updateWishlistItem,
  deleteWishlistItem,
} = require("../controllers/wishlist.controller");

router.use(authMiddleware);

router.get("/", listWishlist);
router.post("/", addWishlistItem);
router.put("/:startupId", updateWishlistItem);
router.delete("/:startupId", deleteWishlistItem);

module.exports = router;
