const {
  body,
  validationResult,
  matchedData,
  oneOf,
  query,
} = require("express-validator");
const usersStorage = require("../storages/usersStorage");

const alphaErr = "must only contain letters.";
const nameLengthErr = "must be between 1 and 10 chars.";

const validateUser = [
  body("firstName")
    .trim()
    .isAlpha()
    .withMessage(`First name ${alphaErr}`)
    .isLength({ min: 1, max: 10 })
    .withMessage(`First name ${nameLengthErr}`),
  body("lastName")
    .trim()
    .isAlpha()
    .withMessage(`Last name ${alphaErr}`)
    .isLength({ min: 1, max: 10 })
    .withMessage(`Last name ${nameLengthErr}`),
  body("email").trim().isEmail().withMessage("Email must be valid."),
  body("age")
    .optional({ checkFalsy: true })
    .trim()
    .isInt({ min: 18, max: 120 })
    .withMessage("Age must be a number between 18 and 120."),
  body("bio")
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 200 })
    .withMessage(`Bio can - at most - be 200 chars.`),
];

const validateSearch = oneOf(
  [
    query("name")
      .trim()
      .isAlpha()
      .withMessage(`Name ${alphaErr}`)
      .isLength({ min: 1, max: 10 })
      .withMessage(`Name ${nameLengthErr}`),
    query("email").trim().isEmail().withMessage("Email must be valid."),
  ],
  { message: "Enter a valid name or email to search.", errorType: "flat" },
);

exports.usersListGet = (req, res) => {
  res.render("index", {
    title: "User list",
    users: usersStorage.getUsers(),
  });
};

exports.usersCreateGet = (req, res) => {
  res.render("createUser", {
    title: "Create user",
  });
};

exports.usersUpdateGet = (req, res) => {
  const user = usersStorage.getUser(req.params.id);
  res.render("updateUser", {
    title: "Update user",
    user,
  });
};

exports.usersCreatePost = [
  validateUser,
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).render("createUser", {
        title: "Create user",
        errors: errors.array(),
      });
    }

    const { firstName, lastName, email, age, bio } = matchedData(req, {
      includeOptionals: true,
    });
    usersStorage.addUser({ firstName, lastName, email, age, bio });
    res.redirect("/");
  },
];

exports.usersUpdatePost = [
  validateUser,
  (req, res) => {
    const user = usersStorage.getUser(req.params.id);
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).render("updateUser", {
        title: "Update user",
        user,
        errors: errors.array(),
      });
    }

    const { firstName, lastName, email, age, bio } = matchedData(req, {
      includeOptionals: true,
    });
    usersStorage.updateUser(req.params.id, {
      firstName,
      lastName,
      email,
      age,
      bio,
    });
    res.redirect("/");
  },
];

exports.usersDeletePost = (req, res) => {
  usersStorage.deleteUser(req.params.id);
  res.redirect("/");
};

exports.usersSearchGet = [
  validateSearch,
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).render("index", {
        errors: errors.array(),
      });
    }

    const { name, email } = matchedData(req);
    const users = usersStorage.searchUsers({ name, email });
    res.render("search", {
      users,
    });
  },
];
