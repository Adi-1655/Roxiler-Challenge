import db from "../config/db.js";
import bcrypt from "bcryptjs";
import { validatePassword } from "../helpers/validation.js";

// List and search stores with overall average rating and current user's submitted rating
export const getStores = (req, res) => {
  const userId = req.user.id;
  const { name, address, search, sortBy, sortOrder } = req.query;

  let sql = `
    SELECT 
      s.id, 
      s.name, 
      s.email, 
      s.address,
      IFNULL((SELECT AVG(rating) FROM ratings WHERE store_id = s.id), 0) AS overall_rating,
      (SELECT rating FROM ratings WHERE store_id = s.id AND user_id = ?) AS user_rating
    FROM stores s
    WHERE 1=1
  `;
  
  let params = [userId];

  if (search) {
    sql += " AND (s.name LIKE ? OR s.address LIKE ?)";
    params.push(`%${search}%`, `%${search}%`);
  } else {
    if (name) {
      sql += " AND s.name LIKE ?";
      params.push(`%${name}%`);
    }
    if (address) {
      sql += " AND s.address LIKE ?";
      params.push(`%${address}%`);
    }
  }

  // Handle Sorting
  const allowedSortColumns = ["name", "email", "address", "overall_rating"];
  const allowedSortOrders = ["ASC", "DESC"];

  const cleanSortBy = allowedSortColumns.includes(sortBy) ? sortBy : "name";
  const cleanSortOrder = allowedSortOrders.includes(sortOrder?.toUpperCase()) ? sortOrder.toUpperCase() : "ASC";

  sql += ` ORDER BY ${cleanSortBy} ${cleanSortOrder}`;

  db.query(sql, params, (err, result) => {
    if (err) {
      return res.status(500).json(err);
    }
    res.json(result);
  });
};

// Submit or Modify rating (between 1 and 5) for a store
export const rateStore = (req, res) => {
  const { store_id, rating } = req.body;
  const userId = req.user.id;

  const r = parseInt(rating);
  if (isNaN(r) || r < 1 || r > 5) {
    return res.status(400).json({ message: "Rating must be an integer between 1 and 5." });
  }
  if (!store_id) {
    return res.status(400).json({ message: "Store ID is required." });
  }

  // Verify store exists
  const checkStoreSql = "SELECT id FROM stores WHERE id = ?";
  db.query(checkStoreSql, [store_id], (err, storeResult) => {
    if (err) {
      return res.status(500).json(err);
    }
    if (storeResult.length === 0) {
      return res.status(404).json({ message: "Store not found." });
    }

    // Upsert rating (inserts if new, updates if exists)
    const sql = `
      INSERT INTO ratings (user_id, store_id, rating) 
      VALUES (?, ?, ?) 
      ON DUPLICATE KEY UPDATE rating = ?
    `;
    db.query(sql, [userId, store_id, r, r], (err, result) => {
      if (err) {
        return res.status(500).json(err);
      }
      res.json({ message: "Rating submitted successfully." });
    });
  });
};

// Update user password after logging in (applicable to user and owner roles)
export const updatePassword = async (req, res) => {
  const { password } = req.body;
  const userId = req.user.id;

  const validation = validatePassword(password);
  if (!validation.isValid) {
    return res.status(400).json({ message: validation.message });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const sql = "UPDATE users SET password = ? WHERE id = ?";
    db.query(sql, [hashedPassword, userId], (err, result) => {
      if (err) {
        return res.status(500).json(err);
      }
      res.json({ message: "Password updated successfully." });
    });
  } catch (error) {
    res.status(500).json(error);
  }
};
