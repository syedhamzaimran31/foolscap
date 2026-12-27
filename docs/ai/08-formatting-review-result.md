# Result: formatting and download review

Codex reported five defects and a verdict of NOT READY. All five were fixed.

| Finding | Fix |
|---|---|
| A mark type sent as an array skipped the style checks | Non-text mark types are rejected, with a regression test |
| Choosing the displayed font for mixed text did nothing | Mixed selections now show an empty choice |
| Named colours were lost in Word files | Colours are resolved to hex before export |
| Numbered lists starting at zero became one | Zero is kept |
| Escape in a formatting menu lost keyboard focus | Focus returns to the control, or to the text after a change |
