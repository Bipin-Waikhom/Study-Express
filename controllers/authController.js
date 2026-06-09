const User = require("../models/User");
const generateToken = require("../utils/generateToken");

const cookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

const getHome = (req, res) => {
  res.render("home", {
    title: "Home",
  });
};

const getProjectGuidelines = (req, res) => {
  res.render("project-guidelines", {
    title: "Project Guidelines",
  });
};

const getRegister = (req, res) => {
  res.render("register", {
    title: "Register",
    error: null,
    old: {},
  });
};

const registerUser = async (req, res, next) => {
  try {
    const name = req.body.name?.trim();
    const email = req.body.email?.trim().toLowerCase();
    const password = req.body.password;

    if (!name || !email || !password) {
      return res.status(400).render("register", {
        title: "Register",
        error: "All fields are required",
        old: { name, email },
      });
    }

    if (password.length < 6) {
      return res.status(400).render("register", {
        title: "Register",
        error: "Password must be at least 6 characters long",
        old: { name, email },
      });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).render("register", {
        title: "Register",
        error: "Email is already registered",
        old: { name, email },
      });
    }

    const user = await User.create({
      name,
      email,
      password,
    });

    const token = generateToken(user._id);

    res.cookie("token", token, cookieOptions);
    res.redirect("/dashboard");
  } catch (error) {
    next(error);
  }
};

const getLogin = (req, res) => {
  res.render("login", {
    title: "Login",
    error: null,
    old: {},
  });
};

const loginUser = async (req, res, next) => {
  try {
    const email = req.body.email?.trim().toLowerCase();
    const password = req.body.password;

    if (!email || !password) {
      return res.status(400).render("login", {
        title: "Login",
        error: "Email and password are required",
        old: { email },
      });
    }

    const user = await User.findOne({ email }).select("+password");

    if (!user) {
      return res.status(401).render("login", {
        title: "Login",
        error: "Invalid email or password",
        old: { email },
      });
    }

    const isMatch = await user.matchPassword(password);

    if (!isMatch) {
      return res.status(401).render("login", {
        title: "Login",
        error: "Invalid email or password",
        old: { email },
      });
    }

    const token = generateToken(user._id);

    res.cookie("token", token, cookieOptions);
    res.redirect("/dashboard");
  } catch (error) {
    next(error);
  }
};

const getDashboard = (req, res) => {
  res.render("dashboard", {
    title: "Dashboard",
  });
};

const getProfile = (req, res) => {
  res.render("profile", {
    title: "Profile",
    error: null,
    success: null,
    old: {
      name: req.user.name,
      email: req.user.email,
    },
  });
};

const updateProfile = async (req, res, next) => {
  try {
    const name = req.body.name?.trim();
    const email = req.body.email?.trim().toLowerCase();

    if (!name || !email) {
      return res.status(400).render("profile", {
        title: "Profile",
        error: "Name and email are required",
        success: null,
        old: { name, email },
      });
    }

    if (name.length < 2) {
      return res.status(400).render("profile", {
        title: "Profile",
        error: "Name must be at least 2 characters long",
        success: null,
        old: { name, email },
      });
    }

    const existingUser = await User.findOne({
      email,
      _id: { $ne: req.user._id },
    });

    if (existingUser) {
      return res.status(400).render("profile", {
        title: "Profile",
        error: "Email is already used by another account",
        success: null,
        old: { name, email },
      });
    }

    req.user.name = name;
    req.user.email = email;

    await req.user.save();

    res.locals.user = req.user;

    res.render("profile", {
      title: "Profile",
      error: null,
      success: "Profile updated successfully",
      old: {
        name: req.user.name,
        email: req.user.email,
      },
    });
  } catch (error) {
    next(error);
  }
};

const updatePassword = async (req, res, next) => {
  try {
    const currentPassword = req.body.currentPassword;
    const newPassword = req.body.newPassword;
    const confirmPassword = req.body.confirmPassword;

    const renderPasswordError = (message) => {
      return res.status(400).render("profile", {
        title: "Profile",
        error: message,
        success: null,
        old: {
          name: req.user.name,
          email: req.user.email,
        },
      });
    };

    if (!currentPassword || !newPassword || !confirmPassword) {
      return renderPasswordError("All password fields are required");
    }

    if (newPassword.length < 6) {
      return renderPasswordError(
        "New password must be at least 6 characters long",
      );
    }

    if (newPassword !== confirmPassword) {
      return renderPasswordError("New password and confirm password must match");
    }

    const user = await User.findById(req.user._id).select("+password");
    const isMatch = await user.matchPassword(currentPassword);

    if (!isMatch) {
      return renderPasswordError("Current password is incorrect");
    }

    user.password = newPassword;
    await user.save();

    res.render("profile", {
      title: "Profile",
      error: null,
      success: "Password updated successfully",
      old: {
        name: req.user.name,
        email: req.user.email,
      },
    });
  } catch (error) {
    next(error);
  }
};

const logoutUser = (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });

  res.redirect("/login");
};

module.exports = {
  getHome,
  getProjectGuidelines,
  getRegister,
  registerUser,
  getLogin,
  loginUser,
  getDashboard,
  getProfile,
  updateProfile,
  updatePassword,
  logoutUser,
};
