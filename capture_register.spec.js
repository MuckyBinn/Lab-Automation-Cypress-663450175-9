// cypress/e2e/capture_register.spec.js
describe("Capture Register API requests and save payloads to JSON", () => {
  it("Visits register form, intercepts register POST and saves payload", () => {

    cy.visit("/");
    cy.get(".nav-btn-register").click({ force: true })

    cy.intercept("POST", "/api/auth/register", (req) => {

    }).as("registerReq");


    const payload = {
      name: "Test User",
      email: `test+${Date.now()}@example.com`,
      password: "Aa123456!"
    };
    cy.get("#registerName").type(payload.name);
    cy.get("#registerEmail").type(payload.email);
    cy.get("#registerPassword").type(payload.password);
    cy.get("#registerConfirmPassword").type(payload.password);

    cy.get("form#registerForm > button[type=submit]").click();
    cy.wait("@registerReq").then(({ request, response }) => {
      const reqBody = request.body || payload;

      cy.task("appendRegisterPayload", {
        timestamp: new Date().toISOString(),
        url: request.url,
        method: request.method,
        body: reqBody,
        status: response?.statusCode,
      });
    });


    cy.screenshot("register-capture");
  });
});
