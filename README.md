# Coast Shift

Open `index.html` in a recent browser. No installation or server is required. Start the race and move out of the middle lane before the blue car reaches you.

## Controls

| Action | Keyboard | Touch |
| --- | --- | --- |
| Start or restart | Space | Start race or Restart |
| Change one lane | ← and → or A and D | Tap an arrow |
| Boost | Hold either Shift key | Hold Nitro while steering |
| Pause or resume | Space, P or Escape | Pause icon or Resume |

The car accelerates automatically from 110 to 230 km/h over the first minute. Nitro adds up to 72 km/h. A full tank lasts three seconds. Release the control after the tank empties, then press again when you have some charge. The tank refills over time and each regular pass restores 9%.

A normal pass earns 10 points. Passing with nitro active earns 20. After five passes, two cars can arrive together. Each wave leaves at least one lane open. Two quick taps let you cross the full road.

The sound button enables optional tones. Switching tabs pauses the game. Your best score is saved in this browser when storage is available.

## Follow the code

Open `live/CoastShift-live.html` for a game preview with selectable source excerpts. Click in the game before using the keyboard.

To follow future saves, run `python3 live/watch.py --watch` from the project folder and open or refresh the preview. Each edit refreshes the embedded game and shows the changed lines. Use **Open game** to play separately without interruptions. Stop the watcher with Ctrl+C. To refresh the excerpts once, run `python3 live/watch.py`.

| File | What to look for |
| --- | --- |
| `race.js` | Speed limits, lane changes, charge, scoring, traffic and collision rules |
| `game.js` | Keyboard and pointer events, pause, sound, best score and animation loop |
| `art.js` | Camera, cached skyline, moving road, shadows and exhaust flames |
| `vehicles.js` | 3D car models and rendering |
| `index.html` | Title artwork, score, buttons and dashboard |
| `style.css` | Desktop, phone and landscape layouts |

Try changing `boostSeconds` from 3 to 5 in `race.js`. Save and hold Shift during the next run. The full tank now lasts five seconds. Restore the value to 3 before running the default tests.

## Rendering

The game starts immediately with a local Canvas renderer that projects the car models into perspective. It also tries to load Three.js 0.160.1 from cdnjs for WebGL car rendering. If the connection, module or WebGL is unavailable, the local renderer keeps running with the same geometry and game rules. The road and scenery use Canvas in both modes. Reduced motion settings disable the camera sway, nitro zoom and speed lines.

## Check the rules

On this Mac, run the following from the project folder to test the simulation without a browser.

```sh
/System/Library/Frameworks/JavaScriptCore.framework/Versions/A/Helpers/jsc race.js tests/race.test.js
```

The tests cover steering, restart-independent race state, boost timing, scoring, collisions, frame rates and a two-minute drive through seeded traffic at full speed. For a manual check, start without steering, restart, move left and hold Shift. The first pass should earn 20 points. Pause while boosting, then resume. Nitro should stay off until you press again.
