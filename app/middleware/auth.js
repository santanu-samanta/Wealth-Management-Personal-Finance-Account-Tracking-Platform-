const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Generate tokens
const generateTokens = (user) => {
    const accessToken = jwt.sign(
        {
            id: user._id,
            email: user.email,
            phone: user.phone,
            isVerify: user.isVerify,
            isAdmin: user.isAdmin,
        },
        process.env.JWT_SECRET || "WEBSKITTERFINALPROJECT",
        { expiresIn: "3m" } 
    );

    const refreshToken = jwt.sign(
        { id: user._id },
        process.env.JWT_REFRESH_SECRET || "WEBSKITTER_REFRESH_SECRET",
        { expiresIn: "7d" }
    );

    return { accessToken, refreshToken };
};

// Verify token helper
const verifyToken = (token, secret) => {
    try {
        return jwt.verify(token, secret);
    } catch (error) {
        return null;
    }
};

 // Authenticate User Middleware
const authenticateUser = async (req, res, next) => {
    try {
        let accessToken = req.cookies.userAccessToken;
        const refreshToken = req.cookies.userRefreshToken;

        // If no tokens at all
        if (!accessToken && !refreshToken) {
            req.flash("warning", "Please login to continue");
            return res.redirect("/login");
        }

        // Verify access token
        if (accessToken) {
            const decoded = verifyToken(
                accessToken,
                process.env.JWT_SECRET || "WEBSKITTERFINALPROJECT"
            );

            if (decoded) {
                // Check if user is admin trying to access user route
                if (decoded.isAdmin) {
                    req.flash("warning", "Admin cannot access user dashboard");
                    return res.redirect("/admin/login");
                }
                
                req.user = decoded;
                return next();
            }
        }

        // Access token expired or invalid, try refresh token
        if (refreshToken) {
            const decodedRefresh = verifyToken(
                refreshToken,
                process.env.JWT_REFRESH_SECRET || "WEBSKITTER_REFRESH_SECRET"
            );

            if (!decodedRefresh) {
                // Invalid refresh token
                clearUserCookies(res);
                req.flash("warning", "Session expired. Please login again");
                return res.redirect("/login");
            }

            // Find user by refresh token
            const user = await User.findById(decodedRefresh.id);
            
            if (!user || user.isBlocked || user.isDeleted || user.isAdminDelete) {
                clearUserCookies(res);
                req.flash("warning", "Account not found or blocked");
                return res.redirect("/login");
            }

            // Generate new tokens
            const tokens = generateTokens(user);
            
            // Set new cookies
            setUserCookies(res, tokens);
            
            req.user = {
                id: user._id,
                email: user.email,
                phone: user.phone,
                isVerify: user.isVerify,
                isAdmin: user.isAdmin
            };
            console.log("token refresh")
            return next();
        }

        req.flash("warning", "Session expired");
        return res.redirect("/login");
    } catch (error) {
        console.error("Auth error:", error);
        clearUserCookies(res);
        req.flash("warning", "Authentication failed");
        res.redirect("/login");
    }
};

// Authenticate Admin Middleware
const authenticateAdmin = async (req, res, next) => {
    try {
        let accessToken = req.cookies.adminAccessToken;
        const refreshToken = req.cookies.adminRefreshToken;

        if (!accessToken && !refreshToken) {
            req.flash("warning", "Please login to continue");
            return res.redirect("/admin/login");
        }

        if (accessToken) {
            const decoded = verifyToken(
                accessToken,
                process.env.JWT_SECRET || "WEBSKITTERFINALPROJECT"
            );

            if (decoded) {
                if (!decoded.isAdmin) {
                    req.flash("warning", "Access denied");
                    return res.redirect("/admin/login");
                }
                
                req.user = decoded;
                return next();
            }
        }

        if (refreshToken) {
            const decodedRefresh = verifyToken(
                refreshToken,
                process.env.JWT_REFRESH_SECRET || "WEBSKITTER_REFRESH_SECRET"
            );

            if (!decodedRefresh) {
                clearAdminCookies(res);
                req.flash("warning", "Session expired. Please login again");
                return res.redirect("/admin/login");
            }

            const user = await User.findById(decodedRefresh.id);
            
            if (!user || !user.isAdmin) {
                clearAdminCookies(res);
                req.flash("warning", "Admin access required");
                return res.redirect("/admin/login");
            }

            const tokens = generateTokens(user);
            setAdminCookies(res, tokens);
            
            req.user = {
                id: user._id,
                email: user.email,
                phone: user.phone,
                isVerify: user.isVerify,
                isAdmin: user.isAdmin
            };
            
            return next();
        }

        req.flash("warning", "Session expired");
        return res.redirect("/admin/login");
    } catch (error) {
        console.error("Admin auth error:", error);
        clearAdminCookies(res);
        req.flash("warning", "Authentication failed");
        res.redirect("/admin/login");
    }
};

// Helper functions for cookies
const setUserCookies = (res, { accessToken, refreshToken }) => {
    res.cookie("userAccessToken", accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 3 * 60 * 1000 
    });

    res.cookie("userRefreshToken", refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 7 * 24 * 60 * 60 * 1000 
    });
};

const setAdminCookies = (res, { accessToken, refreshToken }) => {
    res.cookie("adminAccessToken", accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 3 * 60 * 1000
    });

    res.cookie("adminRefreshToken", refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 7 * 24 * 60 * 60 * 1000
    });
};

const clearUserCookies = (res) => {
    res.clearCookie("userAccessToken");
    res.clearCookie("userRefreshToken");
};

const clearAdminCookies = (res) => {
    res.clearCookie("adminAccessToken");
    res.clearCookie("adminRefreshToken");
};

// Logout functions
const logoutUser = (res) => {
    clearUserCookies(res);
};

const logoutAdmin = (res) => {
    clearAdminCookies(res);
};

const chackloginornot=async(req,res,next)=>{
 try {
        let accessToken = req.cookies.userAccessToken || req.cookies.adminAccessToken;
        const refreshToken = req.cookies.userRefreshToken || req.cookies.adminRefreshToken;

        // If no tokens at all
        if (!accessToken && !refreshToken) {
            req.user=null
            return next();
        }

        // Verify access token
        if (accessToken) {
            const decoded = verifyToken(
                accessToken,
                process.env.JWT_SECRET || "WEBSKITTERFINALPROJECT"
            );

            if (decoded) {
                // Check if user is admin trying to access user route
                if (decoded.isAdmin) {
                    req.flash("warning", "Admin cannot access user dashboard");
                    return res.redirect("/admin/login");
                }
                
                req.user = decoded;
                return next();
            }
        }

        // Access token expired or invalid, try refresh token
        if (refreshToken) {
            const decodedRefresh = verifyToken(
                refreshToken,
                process.env.JWT_REFRESH_SECRET || "WEBSKITTER_REFRESH_SECRET"
            );

            if (!decodedRefresh) {
                // Invalid refresh token
                clearUserCookies(res);
                req.flash("warning", "Session expired. Please login again");
                return res.redirect("/login");
            }

            // Find user by refresh token
            const user = await User.findById(decodedRefresh.id);
            
            if (!user || user.isBlocked || user.isDeleted || user.isAdminDelete) {
                clearUserCookies(res);
                req.flash("warning", "Account not found or blocked");
                return res.redirect("/login");
            }

            // Generate new tokens
            const tokens = generateTokens(user);
            
            // Set new cookies
            setUserCookies(res, tokens);
            
            req.user = {
                id: user._id,
                email: user.email,
                phone: user.phone,
                isVerify: user.isVerify,
                isAdmin: user.isAdmin
            };
            console.log("token refresh")
            return next();
        }

        req.flash("warning", "Session expired");
        return res.redirect("/login");
    } catch (error) {
        console.error("Auth error:", error);
        clearUserCookies(res);
        req.flash("warning", "Authentication failed");
        res.redirect("/login");
    }
}
module.exports = {
    authenticateUser,
    authenticateAdmin,
    generateTokens,
    setUserCookies,
    setAdminCookies,
    logoutUser,
    logoutAdmin,
    chackloginornot
};