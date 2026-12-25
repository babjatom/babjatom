Feature: Analytics
  Visitors can open a sample analytics page with a visits table and chart types.

  Scenario: Analytics sits after Ask Tomi and Theme Playground
    Given I am on the Ask Tomi page
    Then the pages menu should list Ask Tomi, ADS-B radar, Theme Playground, Analytics, Dos games, Recent CVEs, My agents, and Flood monitor in that order

  Scenario: Visitor opens Analytics
    Given I am on the Ask Tomi page
    When I open Analytics from the pages menu
    Then I should see the Analytics heading
    And I should see sample visit data
    And I should see Area, Bar, Line, Pie, Radar, Radial, and Tooltip charts
