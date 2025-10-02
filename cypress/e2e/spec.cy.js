// cypress/e2e/spec.cy.js
describe("Login Flow (success & fail) + screenshots + replay", () => {
  const goodEmail = "muckybinn@gmail.com";
  const goodPass = "1212312121";
  const badPass = "wrong-password";

  beforeEach(() => {
    cy.visit("/");
  });

  it("login success -> check API response only and capture screenshot", () => {
    cy.intercept("POST", "https://robot-lab.onrender.com/api/auth/login").as("loginRequest");

    cy.get(".nav-btn-login").click();
    cy.get("#loginEmail").type(goodEmail);
    cy.get("#loginPassword").type(goodPass);
    cy.get("form > button").click();

    cy.wait("@loginRequest").then(({ response }) => {
      expect(response.statusCode).to.eq(200);
      const token = response?.body?.token;
      expect(token).to.exist;

      cy.writeFile("cypress/results/login.json", {
        case: "success",
        status: response.statusCode,
        body: response.body
      }, { flag: "a+" });
    });

    cy.screenshot("login-success");
  });

  it("login fail -> check API response only and capture screenshot", () => {
    cy.intercept("POST", "https://robot-lab.onrender.com/api/auth/login").as("loginRequestFail");

    cy.get(".nav-btn-login").click();
    cy.get("#loginEmail").type(goodEmail);
    cy.get("#loginPassword").type(badPass);
    cy.get("form > button").click();

    cy.wait("@loginRequestFail").then(({ response }) => {
      const status = response?.statusCode;
      if (status === 200) {
        cy.log("Backend returned 200 but error message in body");
      } else {
        cy.log(`Fail login status: ${status}`);
      }

      cy.writeFile("cypress/results/login.json", {
        case: "fail",
        status: status,
        body: response?.body
      }, { flag: "a+" });
    });

    cy.contains(/invalid|incorrect|please log in|error|failed/i, { timeout: 10000 }).should("exist");

    cy.screenshot("login-fail");
  });

  it("replay login API 10 times (success credentials)", () => {
    const body = { email: goodEmail, password: goodPass };
    const results = [];

    for (let i = 0; i < 10; i++) {
      cy.request({
        method: "POST",
        url: "https://robot-lab.onrender.com/api/auth/login",
        body,
        failOnStatusCode: false
      }).then((resp) => {
        results.push({ run: i + 1, status: resp.status, body: resp.body });
      });
    }

    cy.then(() => {
      cy.writeFile("cypress/results/login-replay-success.json", results);
    });
  });

  it("replay login API 10 times (fail credentials)", () => {
    const body = { email: goodEmail, password: badPass };
    const results = [];

    for (let i = 0; i < 10; i++) {
      cy.request({
        method: "POST",
        url: "https://robot-lab.onrender.com/api/auth/login",
        body,
        failOnStatusCode: false
      }).then((resp) => {
        results.push({ run: i + 1, status: resp.status, body: resp.body });
      });
    }

    cy.then(() => {
      cy.writeFile("cypress/results/login-replay-fail.json", results);
    });
  });
});
