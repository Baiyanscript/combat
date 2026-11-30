Combat Online integration notes

- The original game remains the root index.html and retains its existing Build/ files.
- Use the "Game Mods" link to open mods.html.
- The four added modes are mod-maxcheat.html, mod-funbody.html,
  mod-godmode.html, and mod-allclans.html.
- Added modes reuse the existing root UnityLoader.js, unity.js, master-loader.js,
  Build/CombatOnline_v14.json and related Unity build assets.
- The all-clans page now requests clans.txt from the same site.

Important runtime caveats:
- The supplied funbody/godmode/maxcheat modes redirect game options through
  corsproxy.io and load modified asset bundles from Dropbox. Those are external
  services outside this repository; availability, CORS behavior, and compatibility
  cannot be guaranteed by a static ZIP check.
- These are unofficial gameplay modifications. Test with a guest account and
  do not use them to disrupt public matches.
- GitHub Pages serves static files only; it cannot provide the game's original
  multiplayer backend.
