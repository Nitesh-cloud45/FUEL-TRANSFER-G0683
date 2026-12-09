# Flight controls

Controls are active after selecting **Begin rescue**. The first mission starts with the G0683 supply ship on the left and stranded ATLAS-04 on the right. Find the glowing blue port on ATLAS-04, manoeuvre the refuelling ship's nose connector into range, align the craft, and brake until the relative speed is low.

| Input | Action |
| --- | --- |
| W / Arrow Up | Accelerate in the direction the refuelling ship is facing |
| S / Arrow Down | Reverse thrust |
| A / Arrow Left | Rotate left |
| D / Arrow Right | Rotate right |
| Space | Emergency brake |
| E | Request a fuel-line connection; request safe disconnection after delivery |
| P / Escape | Pause or resume |
| R | Reset the current flight position and velocity |

Connection requires connector distance under 19 m, heading error under 12 degrees, and relative speed under 23 m/s. A connected line releases if the ships drift beyond the safety envelope. Keep the vessels steady until the receiver reaches 72% fuel; the line then disconnects and the mission is scored. E before delivery reports that the transfer is incomplete.

Static asteroids and debris physically block the ship and deflect it on impact. Hard collisions damage the G0683 hull; ordinary contact does not immediately end the mission. Movement uses acceleration, momentum, gradual drag, a capped turn rate, and screen-edge constraints. The emergency brake rapidly damps linear velocity without changing the ship's heading.