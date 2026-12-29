Feature: Privacy
  Visitors can read how this site is hosted, what Ask Tomi sends, and how product analytics work.

  Scenario: Privacy is reachable from the shell
    Given I am on the Ask Tomi page
    When I open Privacy from the sidebar
    Then I should see the Privacy heading
    And I should see that the site does not use advertising cookies
    And I should see that Mixpanel tracks anonymous product interactions, and which ones
    And I should see what the visit counter saves, and that it does not save my IP address
    And I should see that the playground is hosted on GitHub Pages
    And I should see that theme, design style, font, and background preferences stay in the browser
    And I should see the Ask Tomi worker host
    And I should see that Ask Tomi questions and answers stay in this browser for about 30 minutes
    And I should see that Match to your JD sends job-description text to the same Worker
    And I should see that the site does not keep the uploaded file
    And I should see that Recent CVEs loads its data from GitHub and CIRCL
    And I should see the profile pixel host

  Scenario: Privacy is reachable from Ask Tomi
    Given I am on the Ask Tomi page
    Then I should see that messages go to a Cloudflare Worker
    When I open Privacy from the composer disclosure
    Then I should see the Privacy heading
    And that visit should be recorded as coming from the Ask Tomi composer

  Scenario: Visitor turns off analytics
    Given I am on the Privacy page
    Then "Record my visits" should be on
    When I turn off "Record my visits"
    Then this browser should send no analytics events
    And the visit counter should not count this browser
    And "Record my visits" should still be off when I come back
    When I turn it on again
    Then this browser should send analytics events again
