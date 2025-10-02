describe('Login tests for Robot Lab', () => {
  beforeEach(() => {
    cy.visit('/')
  })

  it('successful login shows success message and screenshot', () => {
    cy.get('input[name="email"]').clear().type('existing_user@example.com')
    cy.get('input[name="password"]').clear().type('correct_password')
    cy.get('button[type="submit"]').click()

    cy.contains(/success|ยินดี|logged in|เข้าสู่ระบบสำเร็จ/i, { timeout: 10000 })
      .should('be.visible')

    cy.screenshot('login-success')
  })

  it('failed login shows error message and screenshot', () => {
    cy.get('input[name="email"]').clear().type('nonexist@example.com')
    cy.get('input[name="password"]').clear().type('wrong_password')
    cy.get('button[type="submit"]').click()

    cy.contains(/error|fail|ไม่สำเร็จ|ไม่ถูกต้อง|invalid/i, { timeout: 10000 })
      .should('be.visible')

    cy.screenshot('login-failed')
  })
})