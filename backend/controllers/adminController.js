import db from "../config/db.js";
import bcrypt from "bcryptjs";
import { validateUserData } from "../helpers/validation.js";

//Admin add user api
export const addUser = async (req, res) => {
  try {
    const { name, email, password, address, role } = req.body;

    const validation = validateUserData({ name, email, password, address });
    if (!validation.isValid) {
      return res.status(400).json({ message: validation.message });
    }

    const checkUser =
      "select * from users where email=?";

    db.query(checkUser, [email], async (err, result) => {
      if (err) {
        return res.status(500).json(err);
      }

      if (result.length > 0) {
        return res.status(400).json({
          message: "Email already exists",
        });
      }

      const hashedPassword =
        await bcrypt.hash(password, 10);

      const sql = "insert into users(name,email,password,address,role) values(?,?,?,?,?)";

      db.query(
        sql,
        [name, email, hashedPassword, address, role],
        (err, result) => {
          if (err) {
            return res.status(500).json(err);
          }

          res.status(201).json({message: "User Added Successfully",});
        }
      );
    });
  } catch (error) {
    res.status(500).json(error);
  }
};


//Admin add store api
export const addStore = (req, res) => {
  const {name, email, address, owner_id} = req.body;

  const sql = "insert into stores(name,email,address,owner_id) values(?,?,?,?)";

  db.query(
    sql,
    [name, email, address, owner_id],
    (err, result) => {
      if (err) {
        return res.status(500).json(err);
      }

      res.status(201).json({message: "Store Added Successfully"});
    }
  );
};

//Dashboard statistics api

export const dashboardStats = (req, res) => {

  const usersQuery = "select count(*) as totalUsers from users";

  const storesQuery = "select count(*) as totalStores from stores";

  const ratingsQuery = "select count(*) as totalRatings from ratings";

  
  db.query(usersQuery, (err, users) => {

    if (err) {
      return res.status(500).json(err);
    }

    db.query(storesQuery, (err, stores) => {

      if (err) {
        return res.status(500).json(err);
      }

      db.query(ratingsQuery, (err, ratings) => {

        if (err) {
          return res.status(500).json(err);
        }

        res.json({
          totalUsers: users[0].totalUsers,
          totalStores: stores[0].totalStores,
          totalRatings: ratings[0].totalRatings,
        });
      });
    });
  });
};

// View a list of normal and admin users with sorting and filtering
export const getUsers = (req, res) => {
  const { name, email, address, role, sortBy, sortOrder } = req.query;

  let sql = "SELECT id, name, email, address, role FROM users WHERE role IN ('user', 'admin', 'owner')";
  let params = [];

  if (name) {
    sql += " AND name LIKE ?";
    params.push(`%${name}%`);
  }
  if (email) {
    sql += " AND email LIKE ?";
    params.push(`%${email}%`);
  }
  if (address) {
    sql += " AND address LIKE ?";
    params.push(`%${address}%`);
  }
  if (role) {
    sql += " AND role = ?";
    params.push(role);
  }

  // Handle Sorting
  const allowedSortColumns = ["name", "email", "address", "role"];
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

// View a list of stores with overall average rating, sorting and filtering
export const getStores = (req, res) => {
  const { name, email, address, sortBy, sortOrder } = req.query;

  let sql = `
    SELECT 
      s.id, 
      s.name, 
      s.email, 
      s.address, 
      s.owner_id,
      IFNULL(AVG(r.rating), 0) AS rating
    FROM stores s
    LEFT JOIN ratings r ON s.id = r.store_id
    WHERE 1=1
  `;
  let params = [];

  if (name) {
    sql += " AND s.name LIKE ?";
    params.push(`%${name}%`);
  }
  if (email) {
    sql += " AND s.email LIKE ?";
    params.push(`%${email}%`);
  }
  if (address) {
    sql += " AND s.address LIKE ?";
    params.push(`%${address}%`);
  }

  sql += " GROUP BY s.id";

  // Handle Sorting
  const allowedSortColumns = ["name", "email", "address", "rating"];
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

// View detailed information of a user, joining rating if they are a Store Owner
export const getUserDetails = (req, res) => {
  const { id } = req.params;

  const sql = "SELECT id, name, email, address, role FROM users WHERE id = ?";
  db.query(sql, [id], (err, result) => {
    if (err) {
      return res.status(500).json(err);
    }
    if (result.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    const user = result[0];
    if (user.role === "owner") {
      const ownerSql = `
        SELECT 
          s.id AS store_id, 
          s.name AS store_name, 
          IFNULL(AVG(r.rating), 0) AS rating
        FROM stores s
        LEFT JOIN ratings r ON s.id = r.store_id
        WHERE s.owner_id = ?
        GROUP BY s.id
      `;
      db.query(ownerSql, [id], (err, storeResult) => {
        if (err) {
          return res.status(500).json(err);
        }
        if (storeResult.length > 0) {
          user.store = {
            id: storeResult[0].store_id,
            name: storeResult[0].store_name,
            rating: storeResult[0].rating,
          };
          user.rating = storeResult[0].rating;
        } else {
          user.store = null;
          user.rating = 0;
        }
        res.json(user);
      });
    } else {
      res.json(user);
    }
  });
};