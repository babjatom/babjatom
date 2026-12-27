Feature: Design styles
  Visitors can change what the site is made of: Original, Glass, Material, Neobrutalism, or Soft UI.
  A design style works with every color theme and font. The choice is remembered in this browser.

  Scenario: Original style when nothing is remembered
    Given I have no remembered design style
    When I open the site
    Then the Original design style should be active

  Scenario: Visitor changes the design style on the home page
    Given I am on the home page
    When I open "Design style" in the header
    Then I should see Original, Glass, Material, Neobrutalism, and Soft UI
    When I choose Glass
    Then the page should use the Glass style

  Scenario: Visitor changes the design style on Theme Playground
    Given I am on the Theme Playground page
    When I choose the Material design style
    Then the playground should use the Material style
    And my color theme should stay the same
    And that choice should be remembered in this browser

  Scenario: Design style survives the dice
    Given I am on the home page
    And I have chosen the Glass design style
    When I choose the dice
    Then the page should switch to a random theme
    And the page should still use the Glass style
