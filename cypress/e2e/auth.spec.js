// cypress/e2e/auth.spec.js
describe("Robot Lab - Authentication Flow", () => {
  beforeEach(() => {
    cy.visit("https://robot-lab-five.vercel.app/");
  });

  it("should register a new user and redirect to dashboard", () => {
    cy.contains("Register").click();
    cy.get(".ant-modal", { timeout: 10000 }).should("be.visible");

    const uniqueEmail = `auth_${Date.now()}@test.com`;

    cy.get('input[placeholder="First Name"]').type("Alice");
    cy.get('input[placeholder="Last Name"]').type("Smith");
    cy.get('input[placeholder="Email"]').type(uniqueEmail);
    cy.get('input[placeholder="Password"]').type("123456");

    // intercept register API
    cy.intercept("POST", "https://robot-lab.onrender.com/api/auth/register").as("registerRequest");

    cy.get(".ant-modal button").contains("Register").click();

    cy.wait("@registerRequest").its("response.statusCode").should("eq", 201);

    // intercept login API
    cy.intercept("POST", "https://robot-lab.onrender.com/api/auth/login").as("loginRequest");

    // กด login หลัง register (บางระบบ auto login)
    cy.wait("@loginRequest").then(({ response }) => {
      const token = response.body.token;
      expect(token).to.exist;

      // set token เข้า localStorage ผ่าน Cypress
      cy.window().then((win) => {
        win.localStorage.setItem("token", token);
      });
    });

    cy.visit("https://robot-lab-five.vercel.app/dashboard");

    cy.contains("Welcome,", { timeout: 10000 }).should("be.visible");
    cy.contains(uniqueEmail, { timeout: 10000 }).should("be.visible");
  });

  it("should login with valid credentials and go to dashboard", () => {
    cy.contains("Login").click();
    cy.get(".ant-modal", { timeout: 10000 }).should("be.visible");

    cy.get('input[placeholder="Email"]').type("muckybinn@gmail.com");
    cy.get('input[placeholder="Password"]').type("1212312121");

    cy.intercept("POST", "https://robot-lab.onrender.com/api/auth/login").as("loginRequest");

    cy.get(".ant-modal button").contains("Login").click();

    cy.wait("@loginRequest").then(({ response }) => {
      expect(response.statusCode).to.eq(200);

      const token = response.body.token;
      expect(token).to.exist;

      cy.window().then((win) => {
        win.localStorage.setItem("token", token);
      });
    });

    cy.visit("https://robot-lab-five.vercel.app/dashboard");

    cy.contains("Welcome,", { timeout: 10000 }).should("be.visible");
    cy.contains("muckybinn@gmail.com", { timeout: 8000 }).should("be.visible");
  });
});
