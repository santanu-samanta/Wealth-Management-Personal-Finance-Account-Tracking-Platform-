const express = require("express");
const dotenv = require("dotenv");
const connectdb = require("./app/config/configdb");
const cookieparser = require("cookie-parser");
const expresssession = require("express-session");
const flash = require("connect-flash");
dotenv.config();
const app = express();
connectdb();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.set("view engine", "ejs");
app.set("views", "views");
app.use(express.static("public"));
app.use(express.static('uploads'));
app.use("/uploads", express.static(__dirname + "uploads"));
app.use(cookieparser());
app.use(flash());
app.use(
    expresssession({
        secret: "myserect",
        resave: true,
        saveUninitialized: true,
    })
);
app.use((req, res, next) => {
    res.locals.success_mssg = req.flash("success");
    res.locals.error_mssg = req.flash("error");
    res.locals.warning_mssg = req.flash("warning");
    next();
});
const webrouter = require("./app/routes/web");
const TransitionRouter = require("./app/routes/TransitionRouter");
const adminrouter = require("./app/routes/admin");
const paymentrouter = require("./app/routes/payment");

app.use(webrouter);
app.use(TransitionRouter);
app.use(paymentrouter);
app.use("/admin", adminrouter);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () =>
    console.log(`Server running on http://localhost:${PORT}`)
);
