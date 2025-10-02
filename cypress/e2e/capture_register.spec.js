describe('Capture registration requests', () => {
  beforeEach(() => {
    cy.visit('/')
  })

  it('intercepts register API and saves request bodies to fixtures', () => {
    const saved = []

    cy.intercept('POST', '**/register**', (req) => {
      saved.push({ url: req.url, method: req.method, body: req.body, headers: req.headers })
    }).as('register')

    const testUser = {
      name: 'Cypress Test',
      email: `cypress_${Date.now()}@example.com`,
      password: 'Pa$$w0rd123'
    }

    cy.get('a').contains(/register|สมัคร/i).click({ force: true })
    cy.get('input[name="name"]').type(testUser.name)
    cy.get('input[name="email"]').type(testUser.email)
    cy.get('input[name="password"]').type(testUser.password)
    cy.get('button[type="submit"]').click()

    cy.wait(2000)

    cy.then(() => {
      cy.writeFile('cypress/fixtures/registration_requests.json', saved.length ? saved : [])
    })

    cy.screenshot('after-register-capture')
  })
})