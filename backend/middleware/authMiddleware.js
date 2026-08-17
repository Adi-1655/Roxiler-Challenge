import jwt from "jsonwebtoken";


//Token verification function block
export const verifyToken = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if(!authHeader) {
        return res.status(401).json({message: "Access Denied. No Token Provided"});
    }

    const token = authHeader.split(" ")[1];

    try {
        const decode = jwt.verify(token, process.env.JWT_SECRET);
        console.log(decode);
        req.user = decode;
        next();
    } catch (error) {
        return res.status(401).json({message: "Invalid Token"});
    }
};

//checking admin role

export const isAdmin = (req, res, next) => {
    if(req.user.role !== "admin") {
        return res.status(403).json({message: "Admin Access Only"});
    }

    next();
};

//checking user role

export const isUser = (req, res, next) => {
    if(req.user.role !== "user") {
        return res.status(403).json({message: "User Accesss Only"});
    }

    next();
};

//checking owner role

export const isOwner = (req, res, next) => {
    if(req.user.role !== "owner") {
        return res.status(403).json({message: "Store Owner Access Only"});
    }

    next();
};
