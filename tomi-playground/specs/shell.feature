Feature: Shell navigation
  Visitors move between playground pages from the shared babjatom shell.
  The Resume is the home page. Ask Tomi has its own page.

  Scenario: Home is the Resume with the pages in a hamburger menu
    Given I am on the home page
    Then I should see the Resume
    And I should not see the sidebar
    And I should not see an ambient background
    When I open the menu
    Then it should list Resume, Ask Tomi, ADS-B radar, Theme Playground, Analytics, Dos games, Recent CVEs, My agents, and Flood monitor

  Scenario: Other pages keep the sidebar
    Given I am on the Ask Tomi page
    Then the sidebar should list the same pages
    And an ambient maze light should sit behind the page content

  Scenario: Shell shows the TB logo
    Given I am on the Ask Tomi page
    Then the sidebar brand should show the ">TB_" logo in the active theme's primary colors
    And the browser tab should use the same logo as its favicon

  Scenario: Logo and favicon follow the theme
    Given I am on the Theme Playground
    When I pick another theme
    Then the sidebar logo and the favicon should switch to that theme's primary colors

  Scenario: Ambient maze light stays decorative
    Given I am on the Ask Tomi page
    Then the ambient maze light should not capture pointer events

  Scenario: Desktop starts with maximum maze density
    Given I am on a desktop viewport
    And I am on the Ask Tomi page
    Then the ambient maze should use maximum density

  Scenario: Mobile maze is half as dense as the preference
    Given I am on a tall phone viewport
    And I am on the Ask Tomi page
    Then the ambient maze should use half the configured density

  Scenario: Ambient maze light uses the same slow speed on mobile and desktop
    Given I am on a tall phone viewport
    And I am on the Ask Tomi page
    Then the ambient maze light should travel at the same speed as on desktop

  Scenario: Ambient maze uses a taller grid on a tall phone
    Given I am on a tall phone viewport
    And I am on the Ask Tomi page
    Then the ambient maze should have more rows than columns

  Scenario: Ambient maze regenerates when the viewport is resized
    Given I am on the Ask Tomi page
    When I resize the viewport to a tall phone shape
    Then the ambient maze should have more rows than columns
    And the ambient maze layout should change

  Scenario: Ambient maze pauses when the tab is hidden
    Given I am on the Ask Tomi page
    And the ambient maze light is animating
    When I hide the browser tab
    Then the ambient maze light should stop animating
    When I show the browser tab again
    Then the ambient maze light should resume animating

  Scenario: Ambient IFS stays decorative
    Given I am on the Ask Tomi page
    And the IFS background is selected
    Then I should see the ambient IFS background
    And the ambient IFS should not capture pointer events

  Scenario: Mobile pages menu starts collapsed
    Given I am on a mobile viewport
    And I am on the Ask Tomi page
    Then the pages menu should be hidden
    When I show the menu
    Then the pages menu should be visible

  Scenario: Visitor dismisses the mobile menu by tapping outside
    Given I am on a mobile viewport
    And I am on the Ask Tomi page
    When I show the menu
    And I tap outside the menu
    Then the pages menu should be hidden

  Scenario: Visitor opens Theme Playground from the pages menu
    Given I am on the Ask Tomi page
    When I open Theme Playground from the pages menu
    Then I should see the component showcase
    And I should see recent visits

  Scenario: Flood monitor leaves this site
    Given I am on the Ask Tomi page
    Then the pages menu should list Flood monitor
    And Flood monitor should open flood.tomibabjak.dev in a new tab
    And Flood monitor should show an icon that it leaves this site

  Scenario: Visitor opens Ask Tomi from the pages menu
    Given I am on the Theme Playground page
    When I open Ask Tomi from the pages menu
    Then I should see the Ask Tomi chat
    And the Ask button should be disabled until I enter a question

  Scenario: Legacy Ask Tomi URL opens Ask Tomi
    Given I open the legacy Ask Tomi URL "/tomi-ai"
    Then I should be on the Ask Tomi page

  Scenario: Unknown address opens the Resume
    Given I open an address that does not exist
    Then I should be on the home page
    And I should see the Resume
