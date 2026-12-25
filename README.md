# Lantern Pendulum

A self-contained classroom laboratory for exploring simple pendulums.

Open `index.html` in any modern browser. No server, no accounts, no API keys.

## What it does

- Adjust length (cm), release amplitude, and simulated gravity (Earth, Moon, Mars, Jupiter).
- Watch a live animation of the swing.
- Measure a period by counting zero crossings after you click Measure.
- Compare the measured time with the small-angle formula \( T \approx 2\pi\sqrt{L/g} \).
- Every measurement is stored locally in the browser (localStorage) so students can keep a short experiment log.

## Controls

- **Start swing** — releases the bob from the chosen amplitude.
- **Stop** — freezes the motion.
- **Measure period** — times one full cycle from the next zero crossing.
- **Clear log** — removes the local experiment history.

## Notes

The simulation uses the exact angular equation \(\ddot{\theta} = -(g/L)\sin\theta\) with light damping so the motion eventually settles. The theoretical value uses the common small-angle approximation, which stays accurate for the amplitudes offered here.

All data stays on the device. Nothing is sent over the network.
