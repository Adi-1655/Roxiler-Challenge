import db from "../config/db.js";

// Fetch Store Owner Dashboard statistics (average rating and reviewers list with sorting)
export const getDashboard = (req, res) => {
  const ownerId = req.user.id;
  const { sortBy, sortOrder } = req.query;

  // 1. Get the store owned by this user
  const findStoreSql = "SELECT id, name FROM stores WHERE owner_id = ?";
  db.query(findStoreSql, [ownerId], (err, storeResult) => {
    if (err) {
      return res.status(500).json(err);
    }

    if (storeResult.length === 0) {
      return res.json({
        message: "No store registered for this owner.",
        storeName: null,
        averageRating: 0,
        ratings: [],
      });
    }

    const storeId = storeResult[0].id;
    const storeName = storeResult[0].name;

    // 2. Get the average rating
    const avgSql = "SELECT IFNULL(AVG(rating), 0) AS avg_rating FROM ratings WHERE store_id = ?";
    db.query(avgSql, [storeId], (err, avgResult) => {
      if (err) {
        return res.status(500).json(err);
      }

      const averageRating = avgResult[0].avg_rating;

      // 3. Get the list of users who rated this store
      let listSql = `
        SELECT 
          u.id, 
          u.name, 
          u.email, 
          u.address, 
          r.rating 
        FROM ratings r
        JOIN users u ON r.user_id = u.id
        WHERE r.store_id = ?
      `;

      // Handle Sorting
      const allowedSortColumns = ["name", "email", "address", "rating"];
      const allowedSortOrders = ["ASC", "DESC"];

      const cleanSortBy = allowedSortColumns.includes(sortBy) ? sortBy : "name";
      const cleanSortOrder = allowedSortOrders.includes(sortOrder?.toUpperCase()) ? sortOrder.toUpperCase() : "ASC";

      let sortColumn = "u.name";
      if (cleanSortBy === "email") sortColumn = "u.email";
      else if (cleanSortBy === "address") sortColumn = "u.address";
      else if (cleanSortBy === "rating") sortColumn = "r.rating";

      listSql += ` ORDER BY ${sortColumn} ${cleanSortOrder}`;

      db.query(listSql, [storeId], (err, ratingsResult) => {
        if (err) {
          return res.status(500).json(err);
        }

        res.json({
          storeId,
          storeName,
          averageRating,
          ratings: ratingsResult,
        });
      });
    });
  });
};
