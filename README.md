# ShackFish

ShackFish is a desktop app for macOS (Apple silicon and Intel) and 64-bit Windows. It uses the official Stockfish engine for local chess analysis, practice, and engine comparisons. A board-side mascot explains the moves worth revisiting.

![ShackFish reviewing a blunder with board arrows, mascot commentary, and a move-by-move evaluation graph](docs/images/game-review.png)

*Game review catches the blunder in Fool's Mate. The green arrow shows Stockfish's recommendation from before the blunder, and the purple arrow shows Black's mating reply.*

## What's new in 1.6.0

- **Mac support** brings the analysis board, game reviews, and Engine Autopsy to Apple silicon and Intel Macs. Use **⌘N** for a new board and **⌘O** to import games.
- **Automatic engine setup** downloads and verifies Stockfish 19 on first launch from source on both Windows and macOS. You can then analyze games offline.
- **Desktop builds** use the same command on both platforms. Windows produces a setup executable and macOS produces a universal disk image.

[Run from source](#run-from-source) · [Build an installer](#test-and-package)

## What you can do

| Feature | How it works |
| --- | --- |
| **Analysis board** | Play or drag legal moves on a standalone board. Follow Stockfish's suggested continuations, load a FEN, or flip the board. |
| **PGN review** | Open a PGN file or paste one or more games. Review the main line with an evaluation graph, move classifications, accuracy, and heuristic performance ratings. Use Quick Review for a first pass, then jump between critical moves or to the biggest swing. |
| **Variations and library** | Try an alternative without overwriting the original moves. Temporary variations disappear when you back out. Use **Save game** to keep a game, its review, and any variations you want to retain. Export PGN to share the moves and variations. |
| **Retry my mistakes** | Pick a side and replay critical positions with engine answers hidden. Attempt the move yourself or reveal Stockfish's choice. |
| **Decision Journal** | Record what you considered at a position. Apply the note, then click **Save game** to keep it with the game in the local library. |
| **Personal Scouting Report** | Sync up to 600 finished public games by Chess.com or Lichess username. Browse the history and run local analysis on a sample of up to 50 recent games. Click an example to investigate it on the board. |
| **Engine Autopsy** | Compare two local UCI executables on the same position or a sample from an imported game. Inspect best moves, evaluations, principal variations, and engine errors. Export a Markdown report with the search settings and reproduction commands. |
| **ShackFish coach and appearance** | Board highlights, engine arrows, and mascot reactions explain important moves. Adjust profanity, turn off commentary, customize board colors, and size text and buttons independently. |

Stockfish analysis and saved games stay on your machine. Scouting uses the sites' public game feeds and needs an internet connection. It asks for a username, without a password or access token.

## Screenshots

| Opening commentary | Retry my mistakes |
| --- | --- |
| ![The ShackFish mascot holding notes beside a thought bubble identifying a book move](docs/images/mascot-commentary.png) | ![The retry board with analysis hidden and a Reveal answer button](docs/images/retry-mistakes.png) |
| ShackFish identifies a book move and shows the engine's preferred move. | Replay a mistake from the original position before revealing Stockfish's answer. |

![Engine Autopsy comparing two local Stockfish executables with matching search settings](docs/images/engine-autopsy.png)

*Engine Autopsy compares the bundled Stockfish against a second copy as a baseline check. Expand a position to inspect both lines and the FEN, or export the results as Markdown.*

## Run from source

Install Node.js 24. In Terminal on a Mac or PowerShell on Windows, open the folder containing `package.json` and run

```sh
npm ci
npm start
```

The first launch needs internet access for Electron and [Stockfish 19](engine/SOURCE.txt). Setup checks the archive and executable against pinned SHA-256 hashes, then reuses the local engine on later launches. It uses the system `tar` command. You can also extract the listed archive yourself and name the executable `engine/stockfish` on Mac or `engine/stockfish.exe` on Windows. If Electron is missing, run `npx install-electron`.

On Mac, use **⌘N** for a new board and **⌘O** to import PGN. Closing the window stops analysis. Click ShackFish in the Dock to reopen it or use **⌘Q** to quit. On Windows, use **Ctrl+N** and **Ctrl+O**.

To compare another engine, select **Engines → Choose candidate engine**. Choose a trusted, extracted UCI command-line executable for your system and keep its libraries and network files alongside it. Mac binaries often have no extension and need execute permission. Windows uses `.exe` files.

## Test and package

```sh
npm run setup:engine  # Include real Stockfish in the tests before the first launch
npm test
npm run dist
```

Build on the target operating system. The installer includes the engine, so users can analyze games offline without installing Node.js or Stockfish.

| Build host | Output in `release/` |
| --- | --- |
| macOS with Xcode Command Line Tools | `ShackFish-<version>-mac-universal.dmg` for Apple silicon and Intel. Open the disk image and drag ShackFish into Applications. |
| Windows x64 | `ShackFish-Setup-<version>.exe` |

The Mac build uses an ad hoc signature for local testing. macOS may block a downloaded copy. For public distribution, use a Developer ID Application certificate, enable the hardened runtime, and notarize the app. See [electron-builder’s signing guide](https://www.electron.build/v26/docs/features/code-signing/code-signing-mac/).

To build from Windows using a GitHub repository, run **Actions → Build macOS DMG → Run workflow**. The [workflow](.github/workflows/mac.yml) runs on macOS, tests Stockfish, checks both architectures and the app signature, then saves the DMG as a workflow artifact.

## Project layout

- [desktop/](desktop/) hosts Electron, the UCI adapter, file dialogs, and requests to the two public game feeds.
- [src/](src/) contains the chessboard, PGN tree, review scoring, scouting, Engine Autopsy, and mascot artwork and commentary.
- [test/](test/) covers PGN variations, chess rules, review scoring, and UCI communication.
- [scripts/](scripts/) sets up Stockfish and builds the opening lookup.

See [Engine and artwork notes](PROJECT-NOTES.md) for the review heuristics, engine provenance, and third-party credits.
