Feature: Dos games
  Visitors browse a curated catalog of shareware and freeware DOS games
  and play them in the browser with saves.

  Scenario: Dos games appears in the pages menu
    Given I am on the Ask Tomi page
    Then the pages menu should list Dos games

  Scenario: Visitor opens the Dos games catalog
    Given I am on the Dos games page
    Then I should see the Dos games heading
    And I should see Wolfenstein 3D in the catalog
    And I should see a short shareware credit for Wolfenstein 3D
    And I should see Doom in the catalog
    And I should see a short shareware credit for Doom
    And I should see Bio Menace in the catalog
    And I should see a short freeware credit for Bio Menace
    And I should see Lure of the Temptress in the catalog
    And I should see a short freeware credit for Lure of the Temptress

  Scenario: Games look like the projects on the Resume
    Given I am on the Dos games page
    Then each game should show a card with a picture from that game
    And each game should show its title and year under the picture
    And on desktop the games should be in two rows of two
    And on a phone the games should be in one column

  Scenario: Visitor starts a game from its picture
    Given I am on the Dos games page
    When I click the picture of Doom
    Then I should see the DOS player
    And the player should use the full width of the catalog

  Scenario: Visitor starts Wolfenstein 3D
    Given I am on the Dos games page
    When I play Wolfenstein 3D
    Then I should still see the Dos games heading
    And I should still see Wolfenstein 3D in the catalog
    And I should not see the Play Wolfenstein 3D button
    And I should see the DOS player
    And I should see a fullscreen control above the player
    And the pages menu should still offer a way to collapse the sidebar
    And I should be able to return to the catalog

  Scenario: Visitor starts Doom
    Given I am on the Dos games page
    When I play Doom
    Then I should still see the Dos games heading
    And I should still see Doom in the catalog
    And I should not see the Play Doom button
    And I should see the DOS player
    And I should be able to return to the catalog

  Scenario: Doom uses the mouse on desktop
    Given I am on the Dos games page
    When I play Doom
    Then I should see guidance about capturing the mouse

  @untested
  Scenario: Saved progress persists across visits
    Given I am playing Wolfenstein 3D with auto-save enabled
    When I leave Dos games and open it again
    Then saved progress for Wolfenstein 3D should still be available

  Scenario: Phone play uses a slide stick for movement
    Given I am on a mobile viewport
    And I am playing Wolfenstein 3D
    Then I should see guidance about sliding the left stick to move
