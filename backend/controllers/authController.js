import db from "../config/db.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { validateUserData } from "../helpers/validation.js";

// Rgistration function block
export const register = async (req, res) => {
    try {
        console.log(req.body);
        const { name, email, password, address } = req.body;

        const validation = validateUserData({ name, email, password, address });
        if (!validation.isValid) {
            return res.status(400).json({ message: validation.message });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const sql = "insert into users(name, email, password, address, role) values(?,?,?,?,?)";

        db.query(
            sql,
            [name, email, hashedPassword, address, "user"],
            (err,result) => {
                if(err) {
                    return res.status(500).json(err);
                }
                res.status(201).json({message: "User Registered Successfully",});
            }
        );
    } catch (error) {
        res.status(500).json(error);
    }
};

//Login function block
export const login = (req, res) => {
    const { email, password} = req.body;

    const sql = "select * from users where email=?";

    db.query(sql, [email], async (err, result) => {
        if(err) {
            return res.status(500).json(err);
        }
        
        if(result.length == 0) {
            return res.status(404).json({message: "User Not Found",});
        }

        const user = result[0];

        const isMatch = await bcrypt.compare(password, user.password);

        if(!isMatch) {
            return res.status(401).json({message: "Invalid Password",});
        }

        const token = jwt.sign(
            {
                id: user.id,
                role: user.role,
            },
            process.env.JWT_SECRET,
            {
              expiresIn: "1d",  
            }
        );

        res.json({message: "Login Successful", token, role: user.role});
    });
};