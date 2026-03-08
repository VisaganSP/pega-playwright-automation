@onboarding @auth
Feature: Customer Onboarding
  As an AML analyst
  I want to onboard new customers through the Pega portal
  So that their KYC information is captured and verified

  Background:
    Given I am logged into the AML portal
    And I navigate to "Cases" > "New Onboarding"

  # ─── Happy Path ───

  @smoke @sanity @critical
  Scenario: Successfully onboard an individual customer with valid KYC
    When I select "Individual" as the customer type
    And I enter the following customer details:
      | field         | value        |
      | First Name    | John         |
      | Last Name     | TestSmith    |
      | Date of Birth | 01/15/1985   |
      | SSN           | 123-45-6789  |
    And I enter the following address:
      | field          | value          |
      | Street Address | 100 Test St    |
      | City           | Charlotte      |
      | State          | NC             |
      | ZIP Code       | 28202          |
      | Country        | United States  |
    And I trigger CIP verification
    Then the CIP result should be "Pass"
    When I submit the onboarding
    Then I should see no errors
    And the case status should match "Active|Pending Review|Completed"

  @regression @critical
  Scenario: Successfully onboard an entity with beneficial owners
    When I select "Entity" as the customer type
    And I fill "Entity Name" with "Test Corp LLC"
    And I select "Corporation" from "Entity Type"
    And I enter the following address:
      | field          | value          |
      | Street Address | 500 Corp Blvd  |
      | City           | Charlotte      |
      | State          | NC             |
      | ZIP Code       | 28202          |
      | Country        | United States  |
    And I add a beneficial owner:
      | name       | ownership | dob        |
      | Owner One  | 30        | 05/01/1970 |
    And I add a beneficial owner:
      | name       | ownership | dob        |
      | Owner Two  | 25        | 08/15/1980 |
    And I submit the onboarding
    Then I should see no errors
    And enhanced CDD review should be triggered

  # ─── Negative Scenarios ───

  @sanity @negative
  Scenario: Reject onboarding when mandatory SSN is missing
    When I select "Individual" as the customer type
    And I enter the following customer details:
      | field         | value        |
      | First Name    | Jane         |
      | Last Name     | TestDoe      |
      | Date of Birth | 03/22/1990   |
      | SSN           |              |
    And I submit the onboarding
    Then I should see an error message containing "SSN"

  @regression @negative
  Scenario: Flag customer from high-risk country
    When I select "Individual" as the customer type
    And I enter the following customer details:
      | field         | value        |
      | First Name    | Test         |
      | Last Name     | HighRisk     |
      | Date of Birth | 07/10/1975   |
      | SSN           | 987-65-4321  |
    And I enter the following address:
      | field          | value   |
      | Street Address | 1 Road  |
      | City           | Tehran  |
      | Country        | Iran    |
    And I trigger CIP verification
    Then the risk rating should be "High" or "Prohibited"

  # ─── Scenario Outline (Data-Driven) ───

  @regression @boundary
  Scenario Outline: Validate onboarding for different customer types and countries
    When I select "<type>" as the customer type
    And I fill "First Name" with "<first_name>"
    And I fill "Last Name" with "<last_name>"
    And I enter the following address:
      | field   | value     |
      | Country | <country> |
    And I trigger CIP verification
    Then the risk rating should be "<expected_risk>"

    Examples: Standard customers
      | type       | first_name | last_name | country        | expected_risk |
      | Individual | John       | Doe       | United States  | Low           |
      | Individual | Jane       | Smith     | United Kingdom | Low           |
      | Individual | Test       | User      | Canada         | Low           |

    Examples: High-risk countries
      | type       | first_name | last_name | country     | expected_risk |
      | Individual | Test       | Iran      | Iran        | High          |
      | Individual | Test       | Syria     | Syria       | High          |
      | Individual | Test       | DPRK      | North Korea | Prohibited    |
