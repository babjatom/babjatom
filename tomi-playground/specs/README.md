# Specs

Gherkin `.feature` files in this folder are the **acceptance contract** for `tomi-playground`.

Requirements go here first. Vitest tests under `tests/` make the scenarios executable. Implementation follows the spec — not the other way around.

These files are not run by Cucumber. They are for humans and agents. Do not add a Gherkin test runner unless that is requested.

## Workflow

1. Write or update scenarios in a `.feature` file until the desired behavior is unambiguous.
2. Point the agent at that file (or `@wip` scenarios) and ask it to implement the feature **and** tests.
3. Keep tests aligned with the scenarios. Do not ship extra user-facing behavior that is not in the spec.
4. Mark unfinished scenarios `@wip`. Incomplete features stay placeholders and stay out of public navigation.

## Style

- One capability per file (`ask-tomi.feature`, not a dump of the whole app).
- Use visitor language: pages, menus, questions, answers. Avoid selectors, storage keys, and API payloads.
- Prefer `Given` / `When` / `Then`. `And` / `But` are fine. Skip `Background` unless every scenario shares the same setup.
- Name scenarios by outcome (`Visitor submits a typed question`), not by implementation (`POST /chat`).

## Link to tests

Put the scenario name in a comment directly above the test that covers it. One test can cover several scenarios, and one scenario can have several tests.

```ts
// Scenario: Visitor opens Analytics
it('shows the visitor numbers', () => {
```

`tests/specs.test.ts` fails when a scenario has no test, or when a comment names a scenario that does not exist. It checks only that the link exists, so make sure the test really covers the steps.

Two tags let a scenario pass without a test:

- `@wip`: the feature is not finished.
- `@untested`: the feature works, but only a real browser can check it. Remove the tag when you add a test.
