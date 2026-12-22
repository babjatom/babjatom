Feature: Resume
  Visitors see who Tomi is, what they built, and how to reach them.
  The Resume is the site home page.

  Scenario: Visitor sees the introduction
    Given I am on the home page
    Then I should see a portrait and the title "Senior Full-stack Engineer"
    And I should be able to book a call, open Ask Tomi, and download the CV
    And I should see links to LinkedIn, GitHub, and email

  Scenario: Visitor sees the tech carousel
    Given I am on the home page
    Then I should see a moving row of logos of the tech Tomi uses
    And the row should pause when I point at it
    And the row should stand still when I prefer reduced motion

  Scenario: Visitor sees the projects
    Given I am on the home page
    Then I should see ADS-B radar, Plots, Elitebrains, PropertyGuru, and Rabbit Finance in that order
    And each project should show its years and what it is

  Scenario: Visitor opens a project description
    Given I am on the home page
    When I open "What I did" on Plots
    Then I should see the description in place

  Scenario: Visitor opens the live radar
    Given I am on the home page
    When I choose "See it live" on ADS-B radar
    Then I should be on the ADS-B radar page

  Scenario: Shared links describe the page
    When I share the home page
    Then the preview should name Tomas Babjak, Senior Full-stack Engineer
    When I share the Ask Tomi page
    Then the preview should name Ask Tomi
