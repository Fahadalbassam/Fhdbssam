// Measurements shared by the page and source/render.py, in metres. Keep everything after "default" as plain JSON.
export default {
  "screen": {
    "near": 0.3,
    "bottom": 0.6,
    "cell": 0.03,
    "columns": 92,
    "rows": 80
  },
  "word": {
    "x": [
      0.62,
      2.0
    ],
    "z": [
      1.2,
      1.8
    ]
  },
  "passes": {
    "fill": 1,
    "window": 1,
    "word": 1,
    "sun": 3
  },
  "views": {
    "wide": {
      "size": [
        3000,
        1700
      ],
      "eye": [
        2.75,
        -3.75,
        1.42
      ],
      "look": [
        1.4,
        0,
        1.4
      ],
      "lens": 25.5,
      "bench": [
        0.6,
        1.95
      ],
      "focus": [
        0.4,
        0.45
      ]
    },
    "tall": {
      "size": [
        1290,
        2796
      ],
      "eye": [
        2.9,
        -4.6,
        1.42
      ],
      "look": [
        0.66,
        0,
        0.98
      ],
      "lens": 53,
      "bench": [
        0.5,
        1.75
      ],
      "focus": [
        0.5,
        0.4
      ]
    }
  }
}
