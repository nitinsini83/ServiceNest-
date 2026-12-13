
const User = require("../models/user");

// RENDER SIGNUP PAGE
module.exports.renderSignupForm = (req, res) => {
  res.render("users/signup.ejs");
};

// SIGNUP LOGIC
module.exports.signup = async (req, res, next) => {
  try {
    const { username, email, password } = req.body;

    const newUser = new User({ email, username });
    const registeredUser = await User.register(newUser, password);

    // Automatically log in after successful signup
    req.login(registeredUser, (err) => {
      if (err) return next(err);

      req.flash("success", "Welcome to ServiceNest!");
      return res.redirect("/services");
    });
  } catch (err) {
    req.flash("error", err.message);
    return res.redirect("/signup");
  }
};

// RENDER LOGIN PAGE
module.exports.renderLoginForm = (req, res) => {
  res.render("users/login.ejs");
};

// AFTER SUCCESSFUL LOGIN
module.exports.loginSuccess = (req, res) => {
  req.flash("success", "Welcome back!");
  return res.redirect("/services");
};

// LOGOUT
module.exports.logout = (req, res, next) => {
  req.logout((err) => {
    if (err) return next(err);

    req.flash("success", "You have been logged out.");
    return res.redirect("/services");
  });
};
