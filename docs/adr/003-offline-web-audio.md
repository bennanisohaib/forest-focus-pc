# ADR 003: Procedural Web Audio Soundscapes

**Status:** Accepted

## Context
Bundling high-bitrate MP3/WAV loops inflates the portable Windows executable and risks licensing issues.

## Decision
Synthesize rain, forest breeze/birdsong, cafe murmur, meadow ambience, and chimes locally with the Web Audio API (`src/lib/audioEngine.ts`), tearing down oscillator/interval nodes whenever a track volume hits 0 or the app unmounts.

## Consequences
Zero extra binary size, 100% offline playback, and clean timer lifecycle management.
