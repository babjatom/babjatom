Feature: Analytics
  Visitors can explore the planes that Tomi's ADS-B receiver saw,
  by day, by week, and by month.

  Scenario: Analytics sits after Ask Tomi and Theme Playground
    Given I am on the Ask Tomi page
    Then the pages menu should list Ask Tomi, ADS-B radar, Theme Playground, Analytics, Dos games, Recent CVEs, My agents, and Flood monitor in that order

  Scenario: Visitor opens Analytics
    Given I am on the Ask Tomi page
    When I open Analytics from the pages menu
    Then I should see the Analytics heading
    And I should see the sections Daily, Weekly, and Monthly in that order
    And each section should show its newest period first

  Scenario: Daily section
    Given I am on the Analytics page
    Then the Daily section should show how many planes, visits, new planes, and visits without a callsign the day had
    And it should show charts of the hours, the aircraft types and sizes, and the airlines
    And it should show the records of the day

  Scenario: Weekly section
    Given I am on the Analytics page
    Then the Weekly section should compare the days of the week by plane size and by hour
    And it should compare the week with the week before

  Scenario: Monthly section
    Given I am on the Analytics page
    Then the Monthly section should show a calendar, the trend, the airlines, the plane sizes, the new planes, and the farthest plane of each day

  Scenario: Visitor picks another period
    Given I am on the Analytics page
    When I go to the day before
    Then the Daily section should show the numbers of that day
    And the Weekly and Monthly sections should not change

  Scenario: Visitor filters the charts
    Given I am on the Analytics page
    Then I can count visits or planes
    And I can pick a plane size for the aircraft type charts
    And I can pick an airline for the airline charts
    And I can keep only weekdays or only weekends in the Weekly and Monthly sections

  Scenario: Visitor reads a chart as a table
    Given I am on the Analytics page
    When I open the numbers of a chart
    Then I should see the same data in a table

  Scenario: The stats do not load
    Given the plane stats are not available
    When I open the Analytics page
    Then I should see that the stats did not load
    And I can try again
