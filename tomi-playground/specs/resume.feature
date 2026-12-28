Feature: Resume
  Visitors see who Tomi is, what they built, and how to reach them.
  The Resume is the site home page.

  Scenario: Visitor sees the introduction
    Given I am on the home page
    Then I should see a card with a portrait, the title "Senior Full-stack Engineer", and links to LinkedIn and GitHub
    And I should see a card with a dotted globe that downloads the complete resume
    And I should see a short text about Tomi with links to email and book a call

  Scenario: Visitor changes the theme with the dice
    Given I am on the home page
    When I choose the dice
    Then the page should switch to a random theme
    And cards, buttons, inputs, and images should all change to that theme's corner radius

  Scenario: Visitor opens the contact panel
    Given I am on the home page
    Then "Book a call or ask me" should show only its text
    When I open "Book a call or ask me"
    Then the button should show a close icon
    And I should see Book a call and Email me
    And I should see a question box below them
    When I press Escape or tap outside
    Then the panel should close

  Scenario: Visitor asks from the contact panel
    Given I have opened the contact panel
    Then I should not see the Tomi AI button
    When I type a question
    Then I should see the Tomi AI button
    When I choose Tomi AI
    Then I should be on the Ask Tomi page
    And my question should already be sent
    And I should see the assistant answer without asking again

  Scenario: Visitor sees the tech carousel
    Given I am on the home page
    Then I should see a moving row of logos of the tech Tomi uses
    And the row should pause when I point at it
    And the row should stand still when I prefer reduced motion

  Scenario: Visitor sees the projects
    Given I am on the home page
    Then I should see ADS-B radar, Plots, Elitebrains, PropertyGuru, and Rabbit Care in that order
    And each project should show its years and what it is

  Scenario: Visitor sees the Plots and PropertyGuru apps
    Given I am on the home page
    When I scroll to the Plots project
    Then its picture should show three screenshots of the Plots mobile app
    When I scroll to the PropertyGuru project
    Then its picture should show three screenshots of the PropertyGuru mobile app
    And each screenshot should have a short description for screen readers

  Scenario: Visitor sees the Elitebrains and Rabbit Care websites
    Given I am on the home page
    When I scroll to the Elitebrains project
    Then its picture should show the Elitebrains home page
    When I scroll to the Rabbit Care project
    Then its picture should show the Rabbit Care home page
    And each picture should have a short description for screen readers

  Scenario: Visitor opens a product from its project
    Given I am on the home page
    When I click the picture of Plots or PropertyGuru
    Then its App Store page should open in a new tab
    When I click the picture of Elitebrains
    Then elitebrains.com should open in a new tab
    When I click the picture of Rabbit Care
    Then rabbitcare.com should open in a new tab
    And each of these projects should also show a text link to the same page

  Scenario: Visitor opens a project description
    Given I am on the home page
    When I open "What I did" on Plots
    Then I should see the description in place

  Scenario: Visitor sees the live radar on its project card
    Given I am on the home page
    Then the ADS-B radar card should show the live radar
    And the map should not catch the page scroll

  Scenario: Visitor opens the live radar over the home page
    Given I am on the home page
    When I click the ADS-B radar picture or "Open the radar"
    Then the live radar should open over the home page
    And I should be able to use its map
    And I should see a close button in the corner
    When I close it, press Escape, or go back
    Then I should be on the home page without the radar

  @untested
  Scenario: Radar fits the screen
    Given I have opened the live radar from the home page
    Then on a phone it should fill the screen
    And on a larger screen it should show in a popup over at least three quarters of the screen
    And the page around the popup should be blurred

  Scenario: Shared links describe the page
    When I share the home page
    Then the preview should name Tomas Babjak, Senior Full-stack Engineer
    When I share the Ask Tomi page
    Then the preview should name Ask Tomi
