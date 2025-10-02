// cypress/e2e/register.cy.js
describe("Register API Test (success & fail + replay)", () => {
  beforeEach(() => {
    cy.visit("https://robot-lab-five.vercel.app");
  });

  it("should register successfully, capture request and save to JSON", () => {
    cy.intercept("POST", "https://robot-lab.onrender.com/api/auth/register").as("registerUser");

    cy.contains("Register").click({ force: true });

    cy.get("#firstName").type("NongSaya");
    cy.get("#lastName").type("NarakChipHai");
    cy.get('input[type="email"]').type(`WhyNongSayaSoCuteWaNongAiMaiKhaojaiAaiWhunwailaew${Date.now()}@nongsayacutestintheworld.com`);
    cy.get('input[type="password"]').first().type("123456");
    cy.get('input[type="password"]').first().type("123456");
    cy.get('input[type="password"]').last().type("123456");
    cy.get("form > button").click();

    cy.wait("@registerUser").then((interception) => {
      const result = {
        case: "success",
        url: interception.request.url,
        method: interception.request.method,
        body: interception.request.body,
        status: interception.response?.statusCode,
        response: interception.response?.body,
      };

      cy.writeFile("cypress/results/register.json", result);
    });
    cy.screenshot("register-success");
    cy.contains(/Success|Welcome|Account created/i, { timeout: 10000 }).should("be.visible");
  });

  it("should fail to register with duplicate email and capture screenshot", () => {
    cy.intercept("POST", "https://robot-lab.onrender.com/api/auth/register").as("registerUserFail");

    cy.contains("Register").click({ force: true });

    cy.get("#firstName").type("NongSaya");
    cy.get("#lastName").type("Is The Best!");
    cy.get('input[type="email"]').type("muckybinn@gmail.com"); 
    cy.get('input[type="password"]').first().type("123456");
    cy.get('input[type="password"]').last().type("123456");
    cy.get("form > button").click();

    cy.wait("@registerUserFail", { timeout: 10000 }).then((interception) => {
      const result = {
        case: "fail",
        url: interception.request.url,
        method: interception.request.method,
        body: interception.request.body,
        status: interception.response?.statusCode,
        response: interception.response?.body,
      };

      cy.writeFile("cypress/results/register.json", result, { flag: "a+" });
      cy.screenshot("register-fail");

      cy.log(`Duplicate email response status: ${result.status}`);
    });
  });

  it("should replay the register API 10 times and save results to JSON", () => {
    cy.readFile("cypress/results/register.json").then((body) => {
      const results = [];

      for (let i = 0; i < 10; i++) {
        cy.request({
          method: "POST",
          url: "https://robot-lab.onrender.com/api/auth/register",
          body,
          failOnStatusCode: false,
        }).then((resp) => {
          results.push({ run: i + 1, status: resp.status, body: resp.body });
        });
      }

      cy.then(() => {
        cy.writeFile("cypress/results/register-replay.json", results);
      });
    });
  });

  it("should register with 10 different emails", () => {
    const results = [];

    for (let i = 1; i <= 10; i++) {
      cy.request({
        method: "POST",
        url: "https://robot-lab.onrender.com/api/auth/register",
        body: {
          firstName: "Test",
          lastName: `User${i}`,
          email: `apitest${i}_${Date.now()}@example.com`,
          password: "123456",
          confirmPassword: "123456",
        },
        failOnStatusCode: false,
      }).then((resp) => {
        results.push({ user: i, status: resp.status, body: resp.body });
      });
    }

    cy.then(() => {
      cy.writeFile("cypress/results/register-multi.json", results);
    });
  });
});
