const app = require("./app");
const sequelize = require("./config/db");

require("./models");

sequelize.sync().then(() => {
  app.listen(5000, () => {
    console.log("Server running");
  });
});