@sar @auth
Feature: SAR Filing
  As an AML investigator
  I want to file Suspicious Activity Reports through the Pega system
  So that FinCEN reporting requirements are met accurately and on time

  Background:
    Given I am logged into the AML portal
    And I navigate to "Cases" > "SAR Filing"

  @sanity @critical
  Scenario: Successfully file SAR with complete information
    Given I open alert "ALERT-TEST-001" for SAR filing
    When I fill in subject information:
      | field          | value            |
      | Subject Name   | Test Subject One |
      | Account Number | ACCT-TEST-001    |
    And I fill in suspicious activity details:
      | field               | value       |
      | Activity Start Date | 01/01/2025  |
      | Activity End Date   | 03/01/2025  |
      | Total Amount        | 49500       |
      | Activity Type       | Structuring |
    And I enter the SAR narrative:
      """
      Subject conducted multiple cash deposits below the $10,000 CTR threshold
      over a 60-day period. Twelve deposits ranging from $8,500 to $9,900 were
      made across three branch locations.
      """
    And I submit for QA review
    Then I should see no errors
    And the SAR status should match "QA Review|Pending Review|Submitted"

  @regression @negative
  Scenario: SAR without narrative shows validation error
    Given I open alert "ALERT-TEST-002" for SAR filing
    When I fill in subject information:
      | field          | value           |
      | Subject Name   | Test Subject    |
      | Account Number | ACCT-TEST-002   |
    And I submit for QA review
    Then I should see an error message containing "narrative"

  @regression
  Scenario: QA rejects SAR and returns for revision
    Given I open alert "ALERT-TEST-001" for SAR filing
    When I complete all SAR fields
    And I submit for QA review
    And QA rejects with reason "Narrative is insufficient. Add transaction details."
    Then the SAR status should match "Revision|Returned|Rejected"
