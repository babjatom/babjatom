Feature: Recent CVEs
  Visitors can see security vulnerabilities (CVEs) in two columns:
  the dangerous ones that get the most attention now, and all newly published ones.

  Scenario: Visitor opens Recent CVEs
    Given I am on the Ask Tomi page
    When I open Recent CVEs from the pages menu
    Then I should see the Recent CVEs heading
    And I should see a short explanation of what a CVE is
    And I should see a Most popular column followed by an All column

  Scenario: Most popular shows dangerous CVEs that get attention now
    Given I am on the Recent CVEs page
    Then Most popular should list the CVEs that were seen most often in the last 12 months, most seen first
    And each of them should be published in the last 2 years
    And each of them should be rated High or Critical, or be used in real attacks
    And each of them should show how often it was seen in that time
    And the ones that CISA reports as used in real attacks should be marked
    And I should see that CIRCL and CISA are the sources

  Scenario: All shows every new CVE
    Given I am on the Recent CVEs page
    Then All should list the newest published CVEs, newest first

  Scenario: Each CVE shows the main facts
    Given I am on the Recent CVEs page
    Then each CVE should show its ID, severity, affected product, description, and date
    And a CVE without a score should show "Not scored"
    And each CVE ID should open the full record on cve.org in a new tab

  Scenario: Rejected CVEs are left out
    Given the newest entries include a rejected CVE
    When I open the Recent CVEs page
    Then I should not see the rejected CVE

  Scenario: Visitor filters by technology
    Given I am on the Recent CVEs page
    Then I should see one row of chips with languages, frameworks, platforms, and other technologies
    And the Everything chip should be selected
    When I choose the Next.js chip
    Then Most popular should show only the popular CVEs that affect Next.js
    And All should show the newest CVEs that affect Next.js, newest first
    When I choose the Next.js chip again
    Then both columns should show CVEs for every technology

  Scenario: No popular CVE matches the technology
    Given I am on the Recent CVEs page
    When I choose a technology without popular CVEs
    Then Most popular should say that no CVE of that technology is among the most popular ones

  Scenario: Visitor loads older CVEs
    Given I am on the Recent CVEs page
    When I choose Show more in a column
    Then I should see older CVEs below the ones already shown in that column
    And the other column should not change

  Scenario: A column cannot load
    Given the list behind one column is not available
    When I open the Recent CVEs page
    Then that column should say that the CVEs did not load
    And I should be able to try again
    And the other column should still show its CVEs
