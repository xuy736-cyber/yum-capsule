# Yum Capsule

A meal picker and food diary built with HTML, CSS, and vanilla JavaScript for “Use It Every Day”.

## Use it

https://xuy736-cyber.github.io/yum-capsule/

1. Add your favorite meals in My Menu (40 editable starter ideas (20 homemade and 20 takeout) are included).
2. Choose All, Homemade, or Takeout and turn the machine. When more than one meal matches, consecutive picks do not repeat.
3. Choose “Eat this today”, add a date, mood, and optional note, and save to your diary.
4. Edit memories or delete meals and memories with an Undo option.

The buttons play soft synthesized sounds and release little CSS food drawings. Sound can be switched off in the header. Reduced-motion preferences disable animations. Keyboard controls and visible focus states are supported.

## Remembering

Menu, memories, last pick, category, sound preference, and a writing draft use localStorage under `yum-capsule-v1`. Records stay in the same browser and device; clearing browser data removes them. Private browsing may remove them when the session ends. Storage errors are shown instead of claiming that an unsaved change was saved. There is no account or cloud sync.

Existing menus receive the 36 new starter choices once, without replacing personal meals or diary entries. Removed choices stay removed after the update.

## Files

- index.html — picker
- result.html — selected meal and pick again
- menu.html — add/remove meals
- write.html — write/edit memory
- diary.html — saved memories
- styles.css — responsive styles and food animations
- app.js — behavior, browser storage, and synthesized audio
- machine.png — AI-generated concept illustration

Typography: Patrick Hand and Nunito via Google Fonts (system fallbacks). The illustration and layout/code were developed with AI assistance. For the class originality requirement, adapt the design yourself, understand the code, and document your own sketches and Figma decisions. This implementation does not replace the required three-day personal testing or final process presentation.

## Hosting and development

GitHub Pages serves the main branch root. No build or framework required. To run locally, serve this directory with any static server. The console logs add, delete, restore, pick, and save actions without logging diary text.
