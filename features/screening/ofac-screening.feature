@screening @auth
Feature: OFAC Screening
  As a compliance analyst
  I want to screen customers against OFAC sanctions lists
  So that sanctioned individuals are identified and appropriate action is taken

  Background:
    Given I am logged into the AML portal
    And I navigate to "Screening" > "OFAC Search"

  @sanity @critical
  Scenario: No match found for clean customer
    When I screen the name "John Common TestName"
    Then the screening result should be "No Match"

  @regression @critical
  Scenario: Match found for SDN list entry
    When I screen the name "Test SDN Match Person"
    Then the screening result should be "Match"
    And the match count should be greater than 0

  @regression
  Scenario: Disposition a match as false positive
    When I screen the name "Test SDN Match Person"
    And I disposition the match as "False Positive"
    Then I should see no errors

  @regression
  Scenario Outline: Screening results for different name types
    When I screen the name "<name>"
    Then the screening result should be "<expected>"

    Examples:
      | name                    | expected        |
      | John Common TestName    | No Match        |
      | Test SDN Match Person   | Match           |
      | Test Partial MatchName  | Potential Match |
