Feature: My agents
  Visitors can see a small AI team: one card per role, like employees,
  with the AI model that fits the role best and the reason for the choice.

  Scenario: Visitor opens My agents
    Given I am on the Ask Tomi page
    When I open My agents from the pages menu
    Then I should see the My agents heading
    And I should see the cards CTO, Graphic designer, Software engineer, QA engineer, and Junior developers, in that order
    And I should see when the models were last checked

  Scenario: Each card introduces one agent
    Given I am on the My agents page
    Then each card should show the role, the AI model, and the company that makes it
    And the CTO should be the Linux penguin, the graphic designer the GIMP mascot, the software engineer the Docker whale, the QA engineer the Firefox fox, and the junior developers Android robots
    And each card should say what the agent does and why the model fits
    And the junior developers card should name the coding tool that the model runs in
    And each card should link to the source of the reason in a new tab
