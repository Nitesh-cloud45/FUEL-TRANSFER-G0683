# Flight controls

Controls are active after selecting **Begin rescue**. The first mission starts with the G0683 supply ship on the left and stranded ATLAS-04 on the right. Find the glowing blue port on ATLAS-04, manoeuvre the refuelling ship's nose connector into range, align the craft, and brake until the relative speed is low.

| Input | Action |
| --- | --- |
| W / Arrow Up | Accelerate in the direction the refuelling ship is facing |
| S / Arrow Down | Reverse thrust |
| A / Arrow Left | Rotate left |
| D / Arrow Right | Rotate right |
| Space | Emergency brake |
| E | Connect when ready, or safely disconnect while connected |
| Hold F | Transfer fuel through the connected line |
| Release F | Pause fuel transfer; delivered fuel remains transferred |
| Q | Fire a fuel jet at nearby cracked debris (Levels 3–5, 25% health per hit) |
| M | Mute or unmute sound effects and music |
| P / Escape | Pause or resume |
| R | Reset the current flight position and velocity |

G0683 starts with a 100-unit supply tank; thrust and reverse burn fuel. ATLAS-04 starts at 12/100 units and needs 60 units to reach the 72-unit rescue goal. Fuel bars show both percentages and unit counts.

Connection requires connector distance under 19 m, heading error under 12 degrees, and relative speed under 23 m/s. The ships never snap together: steer the connector into the marked port. The HUD reports range, alignment, relative speed, and stability. A stressed line pauses fuel flow; excessive separation, misalignment, or speed breaks it.

Hold F only while connected and stable to transfer at the configured rate. Releasing F pauses delivery. E safely disconnects a partial transfer when the line is stable; progress is retained if you reconnect. Delivery of 60 units triggers safe release and mission scoring.

Static asteroids and debris physically block the ships. Dangerous impacts damage hulls, and collisions between the spacecraft impart momentum. The stranded receiver can drift after an impact; its movement is included in relative-speed and stability checks. Movement uses acceleration, momentum, gradual drag, a capped turn rate, and screen-edge constraints. The emergency brake rapidly damps linear velocity without changing heading.

In Levels 3–4, aim the G0683 exhaust at cracked debris and tap **Q** for each impact. Holding the key counts once; four distinct hits clear a destructible obstacle. Each successful hit consumes 1.5 fuel units. The campaign screen shows locked, ready, and cleared missions; completion unlocks the next level and saves the best score locally. Turn sensitivity and reduced background motion are available in Settings.