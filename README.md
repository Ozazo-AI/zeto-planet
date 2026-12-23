# ZETO Solution — Introduction Video (v51)

Adds a responsive 16:9 YouTube video for “Introduction to ZETO Planet” directly after Conclusion and before References.

## Deploy
Copy `solution.html`, `data/solution.json`, `assets/solution-sections.js`, and `assets/solution-sections.css` into the matching repository paths. No other files need changing.

## Data
The YouTube video ID `jA-vWB0MQdU`, title, and caption are in the `youtube-video` content item in `data/solution.json`. Change the title/caption there.

The iframe uses youtube-nocookie.com, loads lazily, and opens only when scrolled near. YouTube may still collect data when the player is loaded or interacted with. A fallback link is provided.

All existing content from the user-provided `solution(6).json` is preserved; no alterations to the previous sections or 36 references.
