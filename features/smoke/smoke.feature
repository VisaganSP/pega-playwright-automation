@smoke @auth
Feature: Smoke Tests
  Quick health check to verify the AML portal is functional after deployment

  @critical
  Scenario: Portal loads and user is authenticated
    Given I am logged into the AML portal
    Then I should be on the AML portal dashboard

  @critical
  Scenario: Navigation menu is accessible
    Given I am logged into the AML portal
    When I open the worklist
    Then I should see no errors

  @critical
  Scenario: New case creation is available
    Given I am logged into the AML portal
    When I create a new "Customer Onboarding" case
    Then I should see no errors

  @critical
  Scenario: Case search works
    Given I am logged into the AML portal
    When I search for case "TEST"
    Then I should see no errors
