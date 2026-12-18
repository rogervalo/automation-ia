Feature: User Authentication Flow
  As a registered user
  I want to be able to authenticate into the application
  So that I can access secure area functionalities

  Background:
    Given the user navigates to the login page

  @smoke @positive
  Scenario: Successful login with valid credentials
    When the user submits username "tomsmith" and password "SuperSecretPassword!"
    Then the user should see a confirmation message containing "You logged into a secure area!"
    And the logout button should be visible

  @negative
  Scenario Outline: Failed login with invalid credentials
    When the user submits username "<username>" and password "<password>"
    Then the user should see an alert message containing "<expected_message>"

    Examples:
      | username    | password              | expected_message            |
      | invalidUser | SuperSecretPassword!  | Your username is invalid!   |
      | tomsmith    | wrongPassword!        | Your password is invalid!   |

  @positive
  Scenario: Successful logout from secure area
    Given the user submits username "tomsmith" and password "SuperSecretPassword!"
    When the user clicks the logout button
    Then the user should see a confirmation message containing "You logged out of the secure area!"
