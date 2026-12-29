Feature: Plane stats
  Visitors can explore the planes that Tomi's ADS-B receiver saw,
  by day, by week, and by month.

  Scenario: Visitor finds the plane stats
    When I open the Analytics page
    Then I should see the Planes section below the Visitors section
    And it should have the parts Daily, Weekly, and Monthly in that order
    And each part should show its newest period first

  Scenario: Daily part
    Given I am on the Analytics page
    Then the Daily part should show how many planes, visits, new planes, and visits without a callsign the day had
    And it should show charts of the hours, the aircraft types and sizes, and the airlines
    And it should show the records of the day

  Scenario: Weekly part
    Given I am on the Analytics page
    Then the Weekly part should compare the days of the week by plane size and by hour
    And it should compare the week with the week before

  Scenario: Monthly part
    Given I am on the Analytics page
    Then the Monthly part should show a calendar, the trend, the airlines, the plane sizes, the new planes, and the farthest plane of each day

  Scenario: Visitor picks another day of plane stats
    Given I am on the Analytics page
    When I go to the day before
    Then the Daily part should show the numbers of that day
    And the Weekly and Monthly parts should not change

  Scenario: Visitor reads a chart as a table
    Given I am on the Analytics page
    When I open the numbers of a chart
    Then I should see the same data in a table

  Scenario: The plane stats do not load
    Given the plane stats are not available
    When I open the Analytics page
    Then I should see that the stats did not load
    And I can try again
