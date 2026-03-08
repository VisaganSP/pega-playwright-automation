@sanity @auth
Feature: Sanity Tests
  Post-deployment sanity check covering one critical test per AML flow

  @critical @onboarding
  Scenario: Sanity - Individual onboarding flow
    Given I am logged into the AML portal
    And I navigate to "Cases" > "New Onboarding"
    When I select "Individual" as the customer type
    And I enter the following customer details:
      | field         | value        |
      | First Name    | Sanity       |
      | Last Name     | TestUser     |
      | Date of Birth | 01/01/1985   |
      | SSN           | 111-22-3333  |
    And I submit the onboarding
    Then I should see no errors

  @critical @maintenance
  Scenario: Sanity - Address change flow
    Given I am logged into the AML portal
    And I search for case "CUST-TEST-001"
    When I initiate an address change
    And I enter the new address:
      | field              | value         |
      | New Street Address | Sanity St     |
      | New City           | TestCity      |
      | New Country        | United States |
    And I submit the maintenance request
    Then I should see no errors

  @critical @screening
  Scenario: Sanity - OFAC screening flow
    Given I am logged into the AML portal
    And I navigate to "Screening" > "OFAC Search"
    When I screen the name "Sanity Clean Customer"
    Then the screening result should be "No Match"
