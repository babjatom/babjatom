Feature: Analytics
  Visitors can see how many people visit this site, and what they look at.

  Scenario: Analytics sits after Ask Tomi and Theme Playground
    Given I am on the Ask Tomi page
    Then the pages menu should list Ask Tomi, ADS-B radar, Theme Playground, Analytics, Dos games, Recent CVEs, My agents, and Flood monitor in that order

  Scenario: Visitor opens Analytics
    Given I am on the Ask Tomi page
    When I open Analytics from the pages menu
    Then I should see the Analytics heading
    And I should see the Visitors section

  Scenario: Visitors section
    Given I am on the Analytics page
    Then the Visitors section should show the visitors and page views of the last 7 days
    And it should compare them with the period before
    And it should show the page views for each hour
    And it should show the countries, the browsers, phone or desktop, the top pages, and where visitors come from

  Scenario: Visitor opens the full list of countries
    Given the site has visitors from more than five countries
    Then the pie should show the five largest countries and one slice for all others
    When I open the rest of the countries
    Then I should see every country with its number of visitors
    And I can close the list again

  Scenario: Someone opens a site link in the CV
    Given I read the CV as a PDF
    When I open the link to this site
    Then the Visitors section should count me as a visitor from "My CV"
    And the address should not keep the mark of the CV

  Scenario: Visitor picks another period for the site numbers
    Given I am on the Analytics page
    When I pick 30 days
    Then the Visitors section should show the numbers of the last 30 days
    And it should show the page views for each day

  Scenario: Visitor looks at one source
    Given I am on the Analytics page
    When I pick GitHub in the list of sources
    Then the numbers, hours, countries, browsers, and pages should cover only visitors from GitHub
    And the list should still show all sources
    When I go back to all sources
    Then the Visitors section should cover all visitors again

  Scenario: The site has no visits in the period
    Given nobody visited the site in the last 7 days
    When I open the Analytics page
    Then the Visitors section should say that there are no visits

  Scenario: The visitor numbers do not load
    Given the visitor numbers are not available
    When I open the Analytics page
    Then the Visitors section should say that the numbers did not load
    And I can try again
