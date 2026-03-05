# Gitflow Diagram Web App Implementation Plan

This project aims to create a web application deployable on github.io that visually displays the Gitflow branching model step-by-step. The design will be inspired by GitKraken, featuring a dark mode aesthetic and glow effects for a premium look.

## User Instructions
- Create a web app that can be deployed on github.io.
- The application will display gitflow branching model step by step with diagram and explanatory text.
- The style is inspired from git kraken, dark mode and glow effect.
- Steps:
  - step 1: initial commit: one commit on the main branch, at coordinate 1,1 (top left)
  - step 2: dev branch: exisiting item translate down 1 step, a path branch out from main into dev branch, one commit on dev branch at coordinate 2,1
  - step 3: features: exisiting item translate down 1 step, a path branch out from dev into feature branch, one commit on feature branch at coordinate 3,1
  - step 4: merge to dev: exisiting item translate down 1 step, a path merge from feature into dev branch, one commit on dev branch at coordinate 2,1
  - step 5: release: exisiting item translate down 1 step, dev and feature branches translate right 1 step, a path branch out from dev into release branch, one commit on release branch at coordinate 2,1
  - step 6: release fix: exisiting item translate down 1 step, release, dev and feature branches translate right 1 step, a path branch out from release into fix branch, one commit on fix branch at coordinate 2,1
  - step 7: merge fix: exisiting item translate down 1 step, a path merge from fix into release branch, one commit on release branch at coordinate 3,1
  - step 8: merge to main: exisiting item translate down 1 step, a path merge from release into main branch, one commit on main branch at coordinate 1,1, a tag v1.1.0 is added on main.
  - step 9: merge to dev: exisiting item translate down 1 step, a path merge from release into dev branch, one commit on dev branch at coordinate 4,1
  - step 10: hot fix: exisiting item translate down 1 step, a path branch from main into fix branch, one commit on fix branch at coordinate 2,1
  - step 11: merge to main: exisiting item translate down 1 step, a path merge from fix into main branch, one commit on main branch at coordinate 1,1, a tag v1.1.1 is added on main.
  - step 12: merge to dev: exisiting item translate down 1 step, a path merge from fix into main branch, one commit on dev branch at coordinate 4,1
- Branch labels are specified below the diagram (in the bottom row of the grid)
- Each branch is associated with a discrete guideline
- Commits from the same branch are connected with a plain path
- Staggered animation: 1> existing commit move down 2> new path display gradually from start point (bottom) to end point (up) 3> new commit appears
- Revert the annimation when click previous

## Proposed Changes

### Core Structure
#### [NEW] [index.html]
Will contain the semantic HTML structure: a container for the diagram canvas (using SVG) and a side panel or overlay for explanatory text of the current step, with 'Next' and 'Previous' buttons.

#### [NEW] [style.css]
Custom CSS for the Dark Mode and GitKraken aesthetics. Colors will use a neon palette (blues, greens, purples) with `box-shadow` and `filter: drop-shadow` for the glow effects on commits and lines. SVG `<filter>` definitions in `index.html` will utilize `filterUnits="userSpaceOnUse"` so glow drop shadows don't clip on vertically-constrained paths. Animations will use smooth CSS transitions (`transform: translate`) to move elements as described.

#### [NEW] [logic.js]
State machine to track the 12 steps. Each commit coordinate will be tracked in a grid format `(x, y)` to simplify the logic. The translation operations (e.g., "translate down 1 step") will strictly update these grid coordinates. The final screen pixel positions and SVG translation logic can then be easily derived by mapping grid coordinates to screen positions. In addition, `logic.js` will explicitly draw paths connecting successive commits on the same branch (e.g., `dev-1` with `dev-2`) as well as the paths denoting branching and merging. It will use a `0.01px` horizontal offset for purely vertical lines to bypass WebKit/Blink SVG filter vanishing bugs. It will also render subtle vertical guidelines for active branches and dynamically position branch name labels at the bottom row of the grid. `logic.js` will compute diffs between steps to perform staggered animations (moving existing commits, drawing new paths bottom-to-top, then fading in new commits) and cleanly reverse the sequence when navigating backwards (un-drawing paths top-to-bottom).

## Verification Plan

### Automated Tests
This is a standard frontend static application without a build step currently configured. Verification will rely heavily on browser testing.

### Manual Verification
1. Open `index.html` in the browser.
2. Verify that Dark Mode aesthetics and node/line glow effects accurately reflect the GitKraken inspiration.
3. Click through Steps 1 to 12.
4. Verify coordinates matches instructions at each step:
   - Ensure nodes correctly "translate down 1 step".
   - Ensure that during steps 5 and 6, the specific branches correctly "translate right 1 step" to make room for new columns.
   - Verify all tags (v1.1.0, v1.1.1) appear at the correct step and node.
