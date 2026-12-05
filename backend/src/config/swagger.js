const swaggerUi = require("swagger-ui-express");
const openapi = require("../docs/openapi");

module.exports = {
  openapi,
  serve: swaggerUi.serve,
  setup: swaggerUi.setup(openapi, {
    explorer: true,
    customSiteTitle: "Lama Bakery API Docs",
  }),
};