@maintenance @auth
Feature: Customer Maintenance
  As an AML analyst
  I want to process customer data changes
  So that customer records remain accurate and screening is triggered when needed

  Background:
    Given I am logged into the AML portal

  # ─── Address Change ───

  @smoke @sanity @critical
  Scenario: Successful domestic address change
    Given I search for case "CUST-TEST-001"
    When I initiate an address change
    And I enter the new address:
      | field              | value         |
      | New Street Address | 999 New St    |
      | New City           | San Francisco |
      | New State          | CA            |
      | New ZIP Code       | 94102         |
      | New Country        | United States |
    And I submit the maintenance request
    Then I should see no errors
    And the maintenance status should match "Pending Approval|Submitted"

  @regression @critical @negative
  Scenario: Address change to sanctioned country triggers OFAC rescreening
    Given I search for case "CUST-TEST-002"
    When I initiate an address change
    And I enter the new address:
      | field              | value       |
      | New Street Address | 1 Test St   |
      | New City           | Pyongyang   |
      | New Country        | North Korea |
    And I submit the maintenance request
    Then OFAC rescreening should be triggered

  @regression @security
  Scenario: Unauthorized user cannot modify high-risk customer
    Given I search for case "CUST-HIGH-RISK-001"
    When I initiate an address change
    Then I should see an error message containing "access" or "denied" or "unauthorized"

  # ─── Scenario Outline ───

  @regression @boundary
  Scenario Outline: Address change to different countries and OFAC behavior
    Given I search for case "<case_id>"
    When I initiate an address change
    And I enter the new address:
      | field       | value     |
      | New Country | <country> |
    And I submit the maintenance request
    Then OFAC rescreening triggered should be "<ofac_expected>"

    Examples:
      | case_id         | country        | ofac_expected |
      | CUST-TEST-001   | United States  | No            |
      | CUST-TEST-002   | United Kingdom | Yes           |
      | CUST-TEST-003   | Iran           | Yes           |
      | CUST-TEST-004   | Canada         | No            |
