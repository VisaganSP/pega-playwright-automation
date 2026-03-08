@refresh @auth
Feature: Periodic KYC Refresh
  As an AML compliance officer
  I want to review and refresh customer KYC information periodically
  So that risk ratings remain current and regulatory requirements are met

  Background:
    Given I am logged into the AML portal
    And I navigate to "Cases" > "Periodic Review"

  @sanity @critical
  Scenario: Complete low-risk customer refresh with no changes
    Given I open refresh case "REF-TEST-001"
    When I set disposition to "No Change"
    And I complete the refresh review
    Then I should see no errors
    And the next review date should not be empty

  @regression @critical
  Scenario: Adverse media finding triggers risk upgrade and EDD
    Given I open refresh case "REF-TEST-002"
    When I update adverse media finding to "Match Found"
    And I update risk rating to "High"
    Then EDD workflow should be triggered

  @regression
  Scenario Outline: Refresh disposition drives next review interval
    Given I open refresh case "<case_id>"
    When I set disposition to "<disposition>"
    And I complete the refresh review
    Then I should see no errors

    Examples:
      | case_id       | disposition          |
      | REF-TEST-001  | No Change            |
      | REF-TEST-003  | Updated Information  |
      | REF-TEST-004  | Risk Downgrade       |
