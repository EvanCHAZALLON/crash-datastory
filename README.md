# CRASH data story

Website of the EPFL CS-401 (Applied Data Analysis) project *CRASH: Comparing Recessions Across Sectors and History*, Group 23. Can you hide from a crash? We follow the twelve sectors of the US stock market through the crashes of 2000, 2008 and 2020.

Analysis, code and results notebook: [epfl-ada/ada2026-ada-2026-project-group-23](https://github.com/epfl-ada/ada2026-ada-2026-project-group-23).

## Structure

```
├── index.html              the whole story, one page
├── assets
│   ├── css/style.css       colours and fonts of src/utils/plot.py
│   └── js
│       ├── charts.js       draws each chart from its JSON file, wraps long hover texts
│       ├── game.js         the "where would you hide your $10,000?" game
│       └── main.js         progress bar, navigation, reveals, guided reading
└── data/charts             the five Plotly charts, exported by Part 6 of the notebook
```

The charts are not edited by hand: to change one, change `src/utils/plotly_structure.py` in the analysis repo and run Part 6 of the notebook again.

## Preview locally

```bash
python -m http.server
```

Then open http://localhost:8000 (the charts are loaded with `fetch`, which does not work on `file://`).
