Feature: Recent CVEs
  Visitors can see the newest published security vulnerabilities (CVEs)
  from the official CVE list.

  Scenario: Visitor opens Recent CVEs
    Given I am on the Ask Tomi page
    When I open Recent CVEs from the pages menu
    Then I should see the Recent CVEs heading
    And I should see a short explanation of what a CVE is
    And I should see the newest published CVEs, newest first

  Scenario: Each CVE shows the main facts
    Given I am on the Recent CVEs page
    Then each CVE should show its ID, severity, affected product, description, and publication time
    And a CVE without a score should show "Not scored"
    And each CVE ID should open the full record on cve.org in a new tab

  Scenario: Rejected CVEs are left out
    Given the newest entries include a rejected CVE
    When I open the Recent CVEs page
    Then I should not see the rejected CVE

  Scenario: Visitor loads older CVEs
    Given I am on the Recent CVEs page
    When I choose Show more
    Then I should see older CVEs below the ones already shown

  Scenario: The CVE list cannot load
    Given the official CVE list is not available
    When I open the Recent CVEs page
    Then I should see that the CVEs did not load
    And I should be able to try again
