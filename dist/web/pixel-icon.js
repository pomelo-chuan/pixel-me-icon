/* pixel-icon — zero-dependency 16x16 pixel & smooth icon Web Component (generated) */
(function (global) {
  var PATHS = {
    "altitude":"M7 1h2v1h1v1h1v1h1v1h1v2h-2v-1h-1v-1h-1v-1h-2v1h-1v1h-1v1h-2v-2h1v-1h1v-1h1v-1h1zM7 6h2v5h-2zM1 12h2v1h-2zM4 12h2v1h-2zM7 12h2v1h-2zM10 12h2v1h-2zM13 12h2v1h-2zM1 14h14v1h-14z",
    "app-grid":"M3 2h3v1h1v3h-1v1h-3v-1h-1v-3h1zM10 2h3v1h1v3h-1v1h-3v-1h-1v-3h1zM3 9h3v1h1v3h-1v1h-3v-1h-1v-3h1zM10 9h3v1h1v3h-1v1h-3v-1h-1v-3h1z",
    "arrow-up-right":"M5 3h8v8h-2v-4h-1v1h-1v1h-1v1h-1v1h-1v1h-1v1h-2v-1h1v-1h1v-1h1v-1h1v-1h1v-1h1v-1h1v-1h-5z",
    "backspace":"M5 3h9v1h-9zM4 4h1v1h-1zM14 4h1v8h-1zM3 5h1v1h-1zM7 5h1v1h-1zM11 5h1v1h-1zM2 6h1v1h-1zM8 6h1v1h-1zM10 6h1v1h-1zM1 7h1v2h-1zM9 7h1v2h-1zM2 9h1v1h-1zM8 9h1v1h-1zM10 9h1v1h-1zM3 10h1v1h-1zM7 10h1v1h-1zM11 10h1v1h-1zM4 11h1v1h-1zM5 12h9v1h-9z",
    "barometer":"M5 1h6v1h-6zM3 2h2v1h-2zM11 2h2v1h-2zM2 3h1v2h-1zM7 3h1v1h-1zM13 3h1v2h-1zM1 5h1v6h-1zM4 5h1v1h-1zM10 5h1v1h-1zM14 5h1v6h-1zM9 6h1v1h-1zM3 7h1v1h-1zM8 7h1v3h-2v-2h1zM12 7h1v1h-1zM2 11h1v2h-1zM5 11h1v1h-1zM10 11h1v1h-1zM13 11h1v2h-1zM3 13h2v1h-2zM11 13h2v1h-2zM5 14h6v1h-6z",
    "calendar":"M4 1h2v1h4v-1h2v1h2v12h-12v-12h2zM3 6v7h10v-7zM4 7h2v2h-2zM7 7h2v2h-2zM10 7h2v2h-2zM4 10h2v2h-2zM7 10h2v2h-2z",
    "caret-down":"M2 4h12v1h-1v1h-1v2h-1v1h-1v1h-1v2h-2v-2h-1v-1h-1v-1h-1v-2h-1v-1h-1z",
    "caret-up":"M7 4h2v2h1v1h1v1h1v2h1v1h1v1h-12v-1h1v-1h1v-2h1v-1h1v-1h1z",
    "chart-line":"M2 1h1v7h1v-1h1v-1h1v-1h2v1h1v1h1v1h-2v-1h-2v1h-1v1h-1v1h-1v2h11v2h-12zM12 2h3v3h-1v-1h-1v-1h-1zM11 4h2v1h-1v1h-1v1h-1v-2h1z",
    "check":"M12 4h2v1h-1v1h-1v1h-1v1h-1v1h-1v1h-1v1h-1v1h-2v-1h-1v-1h-1v-1h-1v-1h2v1h1v1h2v-1h1v-1h1v-1h1v-1h1v-1h1z",
    "chevron-down":"M3 5h2v1h1v1h1v1h2v-1h1v-1h1v-1h2v1h-1v1h-1v1h-1v1h-1v1h-2v-1h-1v-1h-1v-1h-1v-1h-1z",
    "chevron-left":"M10 3h1v2h-1v1h-1v1h-1v2h1v1h1v1h1v2h-1v-1h-1v-1h-1v-1h-1v-1h-1v-2h1v-1h1v-1h1v-1h1z",
    "chevron-right":"M5 3h1v1h1v1h1v1h1v1h1v2h-1v1h-1v1h-1v1h-1v1h-1v-2h1v-1h1v-1h1v-2h-1v-1h-1v-1h-1z",
    "chevron-up":"M7 6h2v1h1v1h1v1h1v1h1v1h-2v-1h-1v-1h-1v-1h-2v1h-1v1h-1v1h-2v-1h1v-1h1v-1h1v-1h1z",
    "clock":"M5 1h6v1h-6zM3 2h2v1h-2zM11 2h2v1h-2zM2 3h1v2h-1zM13 3h1v2h-1zM7 4h1v4h4v1h-5zM1 5h1v6h-1zM14 5h1v6h-1zM2 11h1v2h-1zM13 11h1v2h-1zM3 13h2v1h-2zM11 13h2v1h-2zM5 14h6v1h-6z",
    "close":"M3 4h2v1h1v1h1v1h2v-1h1v-1h1v-1h2v1h-1v1h-1v1h-1v2h1v1h1v1h1v1h-2v-1h-1v-1h-1v-1h-2v1h-1v1h-1v1h-2v-1h1v-1h1v-1h1v-2h-1v-1h-1v-1h-1z",
    "coins":"M4 1h6v1h-6zM2 2h2v1h-2zM10 2h2v1h-2zM1 3h1v2h-1zM4 3h6v1h-6zM12 3h1v2h-1zM2 5h10v2h-6v-1h-4zM1 6h1v2h-1zM14 6h1v1h-1zM4 7h2v1h-2zM12 7h2v1h-2zM2 8h2v1h-1v1h-1zM6 8h6v1h-6zM14 8h1v3h-1v2h-1v1h-8v-1h-1v-2h-1v-1h11zM5 11v1h8v-1z",
    "date-format":"M1 2h14v11h-14zM2 3v9h12v-9zM3 4h2v1h-2zM6 4h7v1h-7zM3 6h4v1h-4zM8 6h5v1h-5zM3 8h3v1h-3zM7 8h6v1h-6zM3 10h2v1h-2zM6 10h2v1h-2zM9 10h4v1h-4z",
    "divide":"M7 3h2v2h-2zM2 7h12v2h-12zM7 11h2v2h-2z",
    "ellipsis":"M2 7h2v2h-2zM7 7h2v2h-2zM12 7h2v2h-2z",
    "email":"M6 1h4v1h3v4h1v1h-1v1h-1v-5h-8v5h-1v-1h-1v-1h1v-4h3zM5 4h3v1h-3zM10 4h1v1h-1zM5 6h6v1h-6zM1 7h1v7h1v-1h1v1h8v-1h1v1h1v-7h1v8h-14zM4 8h1v1h-1zM11 8h1v1h-1zM5 9h1v1h-1zM10 9h1v1h-1zM6 10h4v1h-4zM5 11h1v1h-1zM10 11h1v1h-1zM4 12h1v1h-1zM11 12h1v1h-1z",
    "equals":"M2 5h12v2h-12zM2 9h12v2h-12z",
    "eraser":"M9 2h2v1h1v1h1v1h1v1h1v1h-1v1h-1v1h-1v1h-1v1h-1v1h-1v1h5v1h-10v-1h3v-1h1v-1h1v-1h-1v-1h-1v-1h-1v-1h-1v-1h1v-1h1v-1h1v-1h1zM4 7h1v1h-1zM3 8h1v1h-1zM2 9h1v1h-1zM1 10h1v1h-1zM2 11h1v1h-1zM3 12h1v1h-1z",
    "eye":"M5 3h6v1h-6zM3 4h2v1h-2zM11 4h2v1h-2zM2 5h1v1h-1zM13 5h1v1h-1zM1 6h1v4h-1zM7 6h2v1h1v2h-1v1h-2v-1h-1v-2h1zM14 6h1v4h-1zM2 10h1v1h-1zM13 10h1v1h-1zM3 11h2v1h-2zM11 11h2v1h-2zM5 12h6v1h-6z",
    "globe":"M5 1h6v1h-2v1h-2v-1h-2zM3 2h2v1h-2zM11 2h2v1h-2zM2 3h1v2h2v-1h1v1h4v-1h1v1h2v-2h1v2h1v6h-1v2h-1v-2h-2v1h-1v-1h-4v1h-1v-1h-2v2h-1v-2h-1v-6h1zM6 3h1v1h-1zM9 3h1v1h-1zM2 6v4h3v-4zM6 6v4h4v-4zM11 6v4h3v-4zM6 12h1v1h-1zM9 12h1v1h-1zM3 13h2v1h-2zM7 13h2v1h2v1h-6v-1h2zM11 13h2v1h-2z",
    "hash":"M5 2h2v3h3v-3h2v3h2v2h-3v2h2v2h-3v3h-2v-3h-3v3h-2v-3h-2v-2h3v-2h-2v-2h3zM6 7v2h3v-2z",
    "heart":"M3 3h4v1h2v-1h4v1h1v4h-1v1h-1v1h-1v1h-1v1h-1v1h-2v-1h-1v-1h-1v-1h-1v-1h-1v-1h-1v-4h1z",
    "help":"M5 1h6v1h-6zM3 2h2v1h-2zM11 2h2v1h-2zM2 3h1v2h-1zM13 3h1v2h-1zM6 4h4v1h-4zM1 5h1v6h-1zM5 5h1v1h-1zM10 5h1v2h-1zM14 5h1v6h-1zM8 7h2v1h-2zM7 8h1v2h-1zM2 11h1v2h-1zM7 11h1v1h-1zM13 11h1v2h-1zM3 13h2v1h-2zM11 13h2v1h-2zM5 14h6v1h-6z",
    "hours-24":"M2 4h4v1h1v2h-1v1h-1v1h-1v1h-1v1h4v1h-6v-2h1v-1h1v-1h1v-1h1v-2h-2v1h-2v-1h1zM9 4h2v3h2v-3h2v8h-2v-4h-4z",
    "layers":"M7 2h2v1h2v1h2v1h1v1h-1v1h-2v1h-2v1h-2v-1h-2v-1h-2v-1h-1v-1h1v-1h2v-1h2zM6 4v1h-2v1h2v1h4v-1h2v-1h-2v-1zM2 8h2v1h2v1h4v-1h2v-1h2v1h-1v1h-2v1h-6v-1h-2v-1h-1zM2 11h2v1h2v1h4v-1h2v-1h2v1h-1v1h-2v1h-6v-1h-2v-1h-1z",
    "license":"M2 1h9v1h1v1h-1v2h2v-1h1v10h-12zM3 2v11h10v-7h-3v-4zM12 3h1v1h-1zM5 7h6v1h-6zM5 9h6v1h-6zM5 11h4v1h-4z",
    "lightbulb":"M5 1h6v1h-6zM3 2h2v1h-2zM11 2h2v1h-2zM2 3h1v4h-1zM6 3h2v1h-2zM13 3h1v4h-1zM5 4h1v1h-1zM3 7h1v1h-1zM12 7h1v1h-1zM4 8h1v1h-1zM11 8h1v1h-1zM5 9h6v1h-6zM5 11h6v1h-6zM6 13h4v1h-4z",
    "loading-ring":"M6 1h4v2h-4v1h-1v1h-1v1h-1v4h1v1h1v1h1v1h4v-1h1v-1h1v-1h1v-4h2v4h-1v2h-1v1h-1v1h-2v1h-4v-1h-2v-1h-1v-1h-1v-2h-1v-4h1v-2h1v-1h1v-1h2z",
    "location":"M5 1h6v1h-6zM3 2h2v1h-2zM11 2h2v1h-2zM2 3h1v6h-1zM13 3h1v6h-1zM7 4h2v1h1v2h-1v1h-2v-1h-1v-2h1zM3 9h1v1h-1zM12 9h1v1h-1zM4 10h1v1h-1zM11 10h1v1h-1zM5 11h1v1h-1zM10 11h1v1h-1zM6 12h1v1h-1zM9 12h1v1h-1zM7 13h2v1h-2z",
    "lock":"M6 2h4v1h-4zM5 3h1v4h4v-4h1v4h1v1h-8v-1h1zM3 8h1v6h-1zM12 8h1v6h-1zM7 10h2v2h-2zM4 14h8v1h-8z",
    "minus":"M2 7h12v2h-12z",
    "monitor":"M1 2h14v9h-6v2h3v1h-8v-1h3v-2h-6zM2 3v7h12v-7zM4 4h2v1h-1v1h-1z",
    "moon":"M5 1h4v1h-1v1h-2v1h-1v1h-1v5h1v1h1v1h2v1h2v-1h2v-1h2v1h-1v2h-2v1h-6v-1h-2v-1h-1v-2h-1v-6h1v-2h1v-1h2zM12 3h1v1h1v1h-1v1h-1v-1h-1v-1h1z",
    "mountain":"M9 2h1v1h1v1h1v1h1v1h1v2h1v5h-14v-4h1v-1h1v-1h1v-1h1v1h1v1h1v2h1v1h-2v-2h-1v-1h-1v1h-1v1h-1v2h12v-3h-1v-2h-1v-1h-1v-1h-1v-1h-1v1h-1v1h-1v1h-1v-2h1v-1h1v-1h1z",
    "music":"M10 2h4v9h-1v1h-3v-1h-1v-1h1v-1h2v-5h-2v1h-2v8h-1v1h-3v-1h-1v-1h1v-1h2v-8h4z",
    "pause":"M3 2h3v12h-3zM10 2h3v12h-3z",
    "paw":"M5 2h2v3h-2zM9 2h2v3h-2zM2 5h2v3h-2zM12 5h2v3h-2zM6 7h4v1h1v1h1v1h1v3h-1v1h-2v-1h-1v-1h-2v1h-1v1h-2v-1h-1v-3h1v-1h1v-1h1z",
    "percent":"M2 2h4v4h-4zM12 2h2v1h-1v1h-1v1h-1v1h-1v1h-1v1h-1v1h-1v1h-1v1h-1v1h-1v1h-2v-1h1v-1h1v-1h1v-1h1v-1h1v-1h1v-1h1v-1h1v-1h1v-1h1zM3 3v2h2v-2zM10 9h4v4h-4zM11 10v2h2v-2z",
    "play":"M4 2h2v1h2v1h2v1h2v1h2v1h1v2h-1v1h-2v1h-2v1h-2v1h-2v1h-2z",
    "plus":"M7 2h2v5h5v2h-5v5h-2v-5h-5v-2h5z",
    "refresh":"M4 2h7v1h1v1h2v-1h1v3h-4v-2h-1v-1h-5v1h-1v3h-2v-3h1v-1h1zM12 8h2v3h-1v1h-1v1h-7v-1h-1v-1h-2v1h-1v-3h4v2h1v1h5v-1h1z",
    "ruler":"M4 1h8v14h-8zM5 2v12h6v-2h-4v-1h4v-1h-2v-1h2v-1h-4v-1h4v-1h-2v-1h2v-1h-4v-1h4v-1z",
    "scene":"M1 2h14v12h-14zM2 3v10h1v-4h1v-1h1v-1h1v-1h1v1h1v1h1v2h-1v1h-1v1h-1v1h1v-1h1v-1h1v-1h1v-1h1v-1h1v1h1v4h1v-10zM11 4h2v2h-2z",
    "screensaver":"M1 2h14v9h-6v2h3v1h-8v-1h3v-2h-6zM2 3v7h12v-7zM7 4h1v1h1v1h1v1h-1v1h-1v1h-1v-1h-1v-1h-1v-1h1v-1h1zM11 4h1v1h-1z",
    "search":"M4 2h5v1h1v1h1v4h-1v1h-1v1h-5v-1h-1v-1h-1v-4h1v-1h1zM5 3v1h-1v1h-1v2h1v1h1v1h3v-1h1v-1h1v-2h-1v-1h-1v-1zM10 9h1v1h1v1h1v1h1v2h-2v-1h-1v-1h-1v-1h-1v-1h1z",
    "settings":"M6 1h4v2h1v-1h2v1h1v2h-1v1h2v4h-2v1h1v2h-1v1h-2v-1h-1v2h-4v-2h-1v1h-2v-1h-1v-2h1v-1h-2v-4h2v-1h-1v-2h1v-1h2v1h1zM6 5v1h-1v4h1v1h4v-1h1v-4h-1v-1z",
    "shuffle":"M11 2h1v1h1v1h1v1h-1v1h-1v1h-1v-2h-1v1h-1v1h-1v2h1v1h1v1h1v-2h1v1h1v1h1v1h-1v1h-1v1h-1v-2h-2v-1h-1v-1h-2v1h-1v1h-4v-1h3v-1h1v-1h1v-2h-1v-1h-1v-1h-3v-1h4v1h1v1h2v-1h1v-1h2z",
    "sparkle":"M6 2h2v2h1v2h1v1h3v2h-3v1h-1v2h-1v2h-2v-2h-1v-2h-1v-1h-3v-2h3v-1h1v-2h1zM12 2h1v1h1v1h-1v1h-1v-1h-1v-1h1z",
    "star":"M7 1h2v2h1v2h5v1h-1v1h-1v1h-1v2h1v2h1v2h-1v-1h-2v-1h-1v-1h-1v-1h-2v1h-1v1h-1v1h-2v1h-1v-2h1v-2h1v-2h-1v-1h-1v-1h-1v-1h5v-2h1z",
    "sun":"M7 1h2v2h-2zM2 2h1v1h-1zM13 2h1v1h-1zM3 3h1v1h-1zM12 3h1v1h-1zM6 4h4v1h1v1h1v4h-1v1h-1v1h-4v-1h-1v-1h-1v-4h1v-1h1zM1 7h2v2h-2zM13 7h2v2h-2zM3 12h1v1h-1zM12 12h1v1h-1zM2 13h1v1h-1zM7 13h2v2h-2zM13 13h1v1h-1z",
    "swap":"M9 2h2v1h1v1h1v1h1v1h-2v1h-1v1h-2v-1h1v-1h-8v-2h8v-1h-1zM5 8h2v1h-1v1h8v2h-8v1h1v1h-2v-1h-1v-1h-1v-1h-1v-1h2v-1h1z",
    "trending-up":"M9 2h6v5h-2v-2h-1v1h-1v1h-1v2h-1v1h-1v1h-1v-1h-1v-1h-2v1h-1v1h-1v1h-1v-2h1v-1h1v-1h1v-1h2v1h2v-1h1v-1h1v-1h1v-1h-2z",
    "trophy":"M4 2h8v1h2v1h-2v3h2v1h-3v-5h-6v5h-3v-1h2v-3h-2v-1h2zM1 4h1v3h-1zM14 4h1v3h-1zM5 8h1v1h-1zM10 8h1v1h-1zM6 9h4v1h-1v2h2v1h1v1h-8v-1h1v-1h2v-2h-1z",
    "undo":"M5 2h1v3h6v1h1v1h1v5h-1v1h-1v1h-6v-2h5v-1h1v-3h-1v-1h-6v3h-1v-1h-1v-1h-1v-1h-1v-1h1v-1h1v-1h1v-1h1z",
    "vibrate":"M5 2h6v1h1v10h-1v1h-6v-1h-1v-10h1zM6 3v1h-1v8h1v1h4v-1h1v-8h-1v-1zM2 5h1v6h-1zM13 5h1v6h-1zM7 11h2v1h-2z",
    "volume":"M7 2h2v12h-2v-1h-1v-1h-1v-1h-3v-6h3v-1h1v-1h1zM12 3h1v1h-1zM13 4h1v1h-1zM11 5h1v1h-1zM14 5h1v6h-1zM12 6h1v4h-1zM11 10h1v1h-1zM13 11h1v1h-1zM12 12h1v1h-1z"
  };
  var SMOOTH = {
    "altitude":["M8 2.25L8 10.25M4.5 5.75L8 2.25L11.5 5.75M2.25 13.75L13.75 13.75M2.75 11.4L4.75 11.4M11.25 11.4L13.25 11.4"],
    "app-grid":["M3.5 2.25h2a1.25 1.25 0 0 1 1.25 1.25v2a1.25 1.25 0 0 1 -1.25 1.25h-2a1.25 1.25 0 0 1 -1.25 -1.25v-2a1.25 1.25 0 0 1 1.25 -1.25ZM10.5 2.25h2a1.25 1.25 0 0 1 1.25 1.25v2a1.25 1.25 0 0 1 -1.25 1.25h-2a1.25 1.25 0 0 1 -1.25 -1.25v-2a1.25 1.25 0 0 1 1.25 -1.25ZM3.5 9.25h2a1.25 1.25 0 0 1 1.25 1.25v2a1.25 1.25 0 0 1 -1.25 1.25h-2a1.25 1.25 0 0 1 -1.25 -1.25v-2a1.25 1.25 0 0 1 1.25 -1.25ZM10.5 9.25h2a1.25 1.25 0 0 1 1.25 1.25v2a1.25 1.25 0 0 1 -1.25 1.25h-2a1.25 1.25 0 0 1 -1.25 -1.25v-2a1.25 1.25 0 0 1 1.25 -1.25Z"],
    "arrow-up-right":["M5.25 4H12V10.75M4 12L12 4"],
    "backspace":["M6 3.5H13Q14.25 3.5 14.25 4.75V11.25Q14.25 12.5 13 12.5H6L1.75 8ZM7.5 6L11.5 10M11.5 6L7.5 10"],
    "barometer":["M1.75 8a6.25 6.25 0 1 0 12.5 0a6.25 6.25 0 1 0 -12.5 0ZM8 8L10.85 5.15","M7 8a1 1 0 1 0 2 0a1 1 0 1 0 -2 0ZM7.35 4.1a0.65 0.65 0 1 0 1.3 0a0.65 0.65 0 1 0 -1.3 0ZM3.45 8a0.65 0.65 0 1 0 1.3 0a0.65 0.65 0 1 0 -1.3 0ZM11.25 8a0.65 0.65 0 1 0 1.3 0a0.65 0.65 0 1 0 -1.3 0Z"],
    "calendar":["M3.75 3.25h8.5a1.75 1.75 0 0 1 1.75 1.75v7.25a1.75 1.75 0 0 1 -1.75 1.75h-8.5a1.75 1.75 0 0 1 -1.75 -1.75v-7.25a1.75 1.75 0 0 1 1.75 -1.75ZM5.25 1.75L5.25 4.25M10.75 1.75L10.75 4.25M2 6.5L14 6.5","M4.35 9a0.75 0.75 0 1 0 1.5 0a0.75 0.75 0 1 0 -1.5 0ZM7.25 9a0.75 0.75 0 1 0 1.5 0a0.75 0.75 0 1 0 -1.5 0ZM10.15 9a0.75 0.75 0 1 0 1.5 0a0.75 0.75 0 1 0 -1.5 0ZM4.35 11.4a0.75 0.75 0 1 0 1.5 0a0.75 0.75 0 1 0 -1.5 0ZM7.25 11.4a0.75 0.75 0 1 0 1.5 0a0.75 0.75 0 1 0 -1.5 0Z"],
    "caret-down":["","M8 12L14 4H2Z"],
    "caret-up":["","M8 4L14 12H2Z"],
    "chart-line":["M2.25 2.25V13.75H13.75M4.75 10.25L7.5 7.25L9.75 9.25L13.25 4.75M10.75 4.75H13.25V7.25"],
    "check":["M3 8.5L6.25 11.75L13 4.5"],
    "chevron-down":["M3.75 6L8 10.25L12.25 6"],
    "chevron-left":["M10 3.75L5.75 8L10 12.25"],
    "chevron-right":["M6 3.75L10.25 8L6 12.25"],
    "chevron-up":["M3.75 10L8 5.75L12.25 10"],
    "clock":["M1.75 8a6.25 6.25 0 1 0 12.5 0a6.25 6.25 0 1 0 -12.5 0ZM8 4.5V8H11"],
    "close":["M4 4L12 12M12 4L4 12"],
    "coins":["M2 4.15a4.75 2.1 0 1 0 9.5 0a4.75 2.1 0 1 0 -9.5 0ZM2 4.15V6.95A4.75 2.1 0 0 0 11.5 6.95V4.15M4.5 8.8V11.75A4.75 2.1 0 0 0 14 11.75V8.95A4.75 2.1 0 0 0 11.5 7.1M14 8.95A4.75 2.1 0 0 1 9.25 11.05"],
    "date-format":["M3.75 2.75h8.5a2 2 0 0 1 2 2v6.5a2 2 0 0 1 -2 2h-8.5a2 2 0 0 1 -2 -2v-6.5a2 2 0 0 1 2 -2ZM4.25 5.75L5.75 5.75M8 5.75L11.75 5.75M4.25 8.25L7.25 8.25M9.5 8.25L11.75 8.25M4.25 10.75L6.25 10.75M8.5 10.75L11.75 10.75"],
    "divide":["M3 8L13 8","M7 4a1 1 0 1 0 2 0a1 1 0 1 0 -2 0ZM7 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0Z"],
    "ellipsis":["","M2 8a1 1 0 1 0 2 0a1 1 0 1 0 -2 0ZM7 8a1 1 0 1 0 2 0a1 1 0 1 0 -2 0ZM12 8a1 1 0 1 0 2 0a1 1 0 1 0 -2 0Z"],
    "email":["M3.5 3h9a1.75 1.75 0 0 1 1.75 1.75v6.5a1.75 1.75 0 0 1 -1.75 1.75h-9a1.75 1.75 0 0 1 -1.75 -1.75v-6.5a1.75 1.75 0 0 1 1.75 -1.75ZM2.25 4.25L8 8.6L13.75 4.25"],
    "equals":["M3 5.75H13M3 10.25H13"],
    "eraser":["M2 10L9.5 2.5Q10 2 10.5 2.5L14 6Q14.5 6.5 14 7L7.5 13.5H5.5ZM5.5 6.5L10.5 11.5M7.5 13.5H14"],
    "eye":["M2 8C3.55 4.95 5.65 3.75 8 3.75C10.35 3.75 12.45 4.95 14 8C12.45 11.05 10.35 12.25 8 12.25C5.65 12.25 3.55 11.05 2 8ZM6.15 8a1.85 1.85 0 1 0 3.7 0a1.85 1.85 0 1 0 -3.7 0Z"],
    "globe":["M1.75 8a6.25 6.25 0 1 0 12.5 0a6.25 6.25 0 1 0 -12.5 0ZM5.15 8a2.85 6.25 0 1 0 5.7 0a2.85 6.25 0 1 0 -5.7 0ZM2.15 5.8L13.85 5.8M2.15 10.2L13.85 10.2"],
    "hash":["M6.2 2.6L5 13.4M11 2.6L9.8 13.4M2.6 5.8L13.4 5.8M2.2 10.2L13 10.2"],
    "heart":["M8 13.75C8 13.75 2 10.1 2 6.1C2 4.1 3.5 2.6 5.35 2.6C6.55 2.6 7.5 3.25 8 4.2C8.5 3.25 9.45 2.6 10.65 2.6C12.5 2.6 14 4.1 14 6.1C14 10.1 8 13.75 8 13.75Z"],
    "help":["M1.75 8a6.25 6.25 0 1 0 12.5 0a6.25 6.25 0 1 0 -12.5 0ZM6.1 6.1C6.1 4.95 6.95 4.25 8 4.25C9.1 4.25 9.95 4.95 9.95 6.0C9.95 6.95 9.25 7.45 8.55 7.9C8.15 8.15 8 8.45 8 9.0","M7.15 11.45a0.85 0.85 0 1 0 1.7 0a0.85 0.85 0 1 0 -1.7 0Z"],
    "hours-24":["M2.35 6.35C2.35 5.2 3.25 4.5 4.45 4.5C5.65 4.5 6.6 5.2 6.6 6.3C6.6 7.35 5.75 8.1 4.25 9.35L2.35 11.5H6.75M9.6 4.5V8.5H13.65M12.85 4.5L12.85 11.5"],
    "layers":["M8 2.4L13.5 5.35L8 8.3L2.5 5.35ZM2.6 8.45L8 11.35L13.4 8.45M2.6 11.15L8 14.0L13.4 11.15"],
    "license":["M9.25 1.75H4.25C3.42 1.75 2.75 2.42 2.75 3.25V12.75C2.75 13.58 3.42 14.25 4.25 14.25H11.75C12.58 14.25 13.25 13.58 13.25 12.75V5.75L9.25 1.75ZM9.25 1.75V5.75H13.25M5.5 8.75L10.5 8.75M5.5 11.25L8.75 11.25"],
    "lightbulb":["M5.75 11.4H10.25V10.45C10.25 9.6 10.75 9.05 11.25 8.5A4 4 0 1 0 4.75 8.5C5.25 9.05 5.75 9.6 5.75 10.45ZM6.5 13.85L9.5 13.85"],
    "loading-ring":["M14 7A6 6 0 1 1 9 2.1","",1.75],
    "location":["M8 14.25C8 14.25 12.85 10.15 12.85 6.65A4.85 4.85 0 0 0 3.15 6.65C3.15 10.15 8 14.25 8 14.25ZM6.3 6.65a1.7 1.7 0 1 0 3.4 0a1.7 1.7 0 1 0 -3.4 0Z"],
    "lock":["M5.1 7.25h5.8a1.85 1.85 0 0 1 1.85 1.85v3.05a1.85 1.85 0 0 1 -1.85 1.85h-5.8a1.85 1.85 0 0 1 -1.85 -1.85v-3.05a1.85 1.85 0 0 1 1.85 -1.85ZM5.5 7.25V5.0C5.5 3.62 6.62 2.5 8 2.5C9.38 2.5 10.5 3.62 10.5 5.0V7.25","M7.05 10.6a0.95 0.95 0 1 0 1.9 0a0.95 0.95 0 1 0 -1.9 0Z"],
    "minus":["M3 8L13 8"],
    "monitor":["M3.5 2.5h9a1.75 1.75 0 0 1 1.75 1.75v5a1.75 1.75 0 0 1 -1.75 1.75h-9a1.75 1.75 0 0 1 -1.75 -1.75v-5a1.75 1.75 0 0 1 1.75 -1.75ZM8 11L8 13.75M5 13.75L11 13.75"],
    "moon":["M13.5 9.95A5.75 5.75 0 1 1 6.05 2.5A4.85 4.85 0 0 0 13.5 9.95Z","M12.25 2L12.72 3.28L14 3.75L12.72 4.22L12.25 5.5L11.78 4.22L10.5 3.75L11.78 3.28Z"],
    "mountain":["M1.75 12.75L5.25 7.25L7.5 10.5L10.35 3.75L14.25 12.75H1.75Z"],
    "music":["M6.1 11.4V4.25L13.1 2.75V10.1M2.85 11.6a1.65 1.65 0 1 0 3.3 0a1.65 1.65 0 1 0 -3.3 0ZM9.85 10.25a1.65 1.65 0 1 0 3.3 0a1.65 1.65 0 1 0 -3.3 0Z"],
    "pause":["M4.4 2.75h1.2a0.9 0.9 0 0 1 0.9 0.9v8.7a0.9 0.9 0 0 1 -0.9 0.9h-1.2a0.9 0.9 0 0 1 -0.9 -0.9v-8.7a0.9 0.9 0 0 1 0.9 -0.9ZM10.4 2.75h1.2a0.9 0.9 0 0 1 0.9 0.9v8.7a0.9 0.9 0 0 1 -0.9 0.9h-1.2a0.9 0.9 0 0 1 -0.9 -0.9v-8.7a0.9 0.9 0 0 1 0.9 -0.9Z"],
    "paw":["M8 7.5C6.45 7.5 5.6 8.8 4.8 9.95C4.05 11.0 3.75 11.75 4.2 12.6C4.65 13.45 5.85 13.45 6.95 12.85C7.4 12.6 7.7 12.45 8 12.45C8.3 12.45 8.6 12.6 9.05 12.85C10.15 13.45 11.35 13.45 11.8 12.6C12.25 11.75 11.95 11.0 11.2 9.95C10.4 8.8 9.55 7.5 8 7.5Z","M2.05 6.75a1.05 1.35 0 1 0 2.1 0a1.05 1.35 0 1 0 -2.1 0ZM5 4.05a1.05 1.4 0 1 0 2.1 0a1.05 1.4 0 1 0 -2.1 0ZM8.9 4.05a1.05 1.4 0 1 0 2.1 0a1.05 1.4 0 1 0 -2.1 0ZM11.85 6.75a1.05 1.35 0 1 0 2.1 0a1.05 1.35 0 1 0 -2.1 0Z"],
    "percent":["M12.75 3.25L3.25 12.75M2.65 4.5a1.85 1.85 0 1 0 3.7 0a1.85 1.85 0 1 0 -3.7 0ZM9.65 11.5a1.85 1.85 0 1 0 3.7 0a1.85 1.85 0 1 0 -3.7 0Z"],
    "play":["M4.5 3.1L12.75 8L4.5 12.9Z"],
    "plus":["M3 8H13M8 3V13"],
    "refresh":["M2.58 7.04A5.5 5.5 0 0 1 12.86 5.42M12.86 2.77V5.42H10.21M13.42 8.96A5.5 5.5 0 0 1 3.14 10.58M3.14 13.23V10.58H5.79"],
    "ruler":["M6 1.75h4a1.5 1.5 0 0 1 1.5 1.5v9.5a1.5 1.5 0 0 1 -1.5 1.5h-4a1.5 1.5 0 0 1 -1.5 -1.5v-9.5a1.5 1.5 0 0 1 1.5 -1.5ZM8.5 5L11.5 5M9.5 8L11.5 8M8.5 11L11.5 11"],
    "scene":["M3.75 2.25h8.5a2 2 0 0 1 2 2v7.5a2 2 0 0 1 -2 2h-8.5a2 2 0 0 1 -2 -2v-7.5a2 2 0 0 1 2 -2ZM2.25 12.25L5.75 7.75L8.5 10.5L10.75 8.25L13.75 11.75","M9.75 5.25a1 1 0 1 0 2 0a1 1 0 1 0 -2 0Z"],
    "screensaver":["M3.5 2.5h9a1.75 1.75 0 0 1 1.75 1.75v5a1.75 1.75 0 0 1 -1.75 1.75h-9a1.75 1.75 0 0 1 -1.75 -1.75v-5a1.75 1.75 0 0 1 1.75 -1.75ZM8 11L8 13.75M5 13.75L11 13.75","M7.25 4.65L7.9 6.1L9.35 6.75L7.9 7.4L7.25 8.85L6.6 7.4L5.15 6.75L6.6 6.1ZM10.45 5.15a0.7 0.7 0 1 0 1.4 0a0.7 0.7 0 1 0 -1.4 0Z"],
    "search":["M2.25 7a4.75 4.75 0 1 0 9.5 0a4.75 4.75 0 1 0 -9.5 0ZM10.5 10.5L13.75 13.75"],
    "settings":["M7.1 2.33Q7.22 1.85 7.66 1.85L8.34 1.85Q8.78 1.85 8.9 2.33L9.09 3.08Q9.21 3.56 9.51 3.68L9.98 3.88Q10.28 4 10.71 3.75L11.37 3.35Q11.8 3.1 12.11 3.41L12.59 3.89Q12.9 4.2 12.65 4.63L12.25 5.29Q12 5.72 12.12 6.02L12.32 6.49Q12.44 6.79 12.92 6.91L13.67 7.1Q14.15 7.22 14.15 7.66L14.15 8.34Q14.15 8.78 13.67 8.9L12.92 9.09Q12.44 9.21 12.32 9.51L12.12 9.98Q12 10.28 12.25 10.71L12.65 11.37Q12.9 11.8 12.59 12.11L12.11 12.59Q11.8 12.9 11.37 12.65L10.71 12.25Q10.28 12 9.98 12.12L9.51 12.32Q9.21 12.44 9.09 12.92L8.9 13.67Q8.78 14.15 8.34 14.15L7.66 14.15Q7.22 14.15 7.1 13.67L6.91 12.92Q6.79 12.44 6.49 12.32L6.02 12.12Q5.72 12 5.29 12.25L4.63 12.65Q4.2 12.9 3.89 12.59L3.41 12.11Q3.1 11.8 3.35 11.37L3.75 10.71Q4 10.28 3.88 9.98L3.68 9.51Q3.56 9.21 3.08 9.09L2.33 8.9Q1.85 8.78 1.85 8.34L1.85 7.66Q1.85 7.22 2.33 7.1L3.08 6.91Q3.56 6.79 3.68 6.49L3.88 6.02Q4 5.72 3.75 5.29L3.35 4.63Q3.1 4.2 3.41 3.89L3.89 3.41Q4.2 3.1 4.63 3.35L5.29 3.75Q5.72 4 6.02 3.88L6.49 3.68Q6.79 3.56 6.91 3.08ZM6 8a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z"],
    "shuffle":["M2.25 4.25H4.5L10.75 11.75H13.5M2.25 11.75H4.5L10.75 4.25H13.5M11.6 2.5L13.5 4.25L11.6 6.0M11.6 10.0L13.5 11.75L11.6 13.5"],
    "sparkle":["M7.25 2.3Q7.55 7.35 12.6 7.65Q7.55 7.95 7.25 13.0Q6.95 7.95 1.9 7.65Q6.95 7.35 7.25 2.3Z","M11.7 3.3a0.9 0.9 0 1 0 1.8 0a0.9 0.9 0 1 0 -1.8 0Z"],
    "star":["","M7.62 2.87 Q8 2 8.38 2.87 L9.39 5.17 Q9.73 5.96 10.6 6.05 L13.09 6.29 Q14.04 6.39 13.33 7.02 L11.45 8.69 Q10.81 9.26 10.99 10.11 L11.53 12.56 Q11.73 13.49 10.91 13.01 L8.75 11.74 Q8 11.3 7.25 11.74 L5.09 13.01 Q4.27 13.49 4.47 12.56 L5.01 10.11 Q5.19 9.26 4.55 8.69 L2.67 7.02 Q1.96 6.39 2.91 6.29 L5.4 6.05 Q6.27 5.96 6.61 5.17 Z"],
    "sun":["M5.15 8a2.85 2.85 0 1 0 5.7 0a2.85 2.85 0 1 0 -5.7 0ZM8 1.75L8 2.75M8 13.25L8 14.25M1.75 8L2.75 8M13.25 8L14.25 8M3.58 3.58L4.29 4.29M12.42 3.58L11.71 4.29M3.58 12.42L4.29 11.71M12.42 12.42L11.71 11.71"],
    "swap":["M2.75 5L13.25 5M10.75 2.75L13.25 5L10.75 7.25M13.25 11L2.75 11M5.25 8.75L2.75 11L5.25 13.25"],
    "trending-up":["M2 11.5L5.25 8L8 10L13.75 3.25M9.75 3.25H13.75V7.25"],
    "trophy":["M5 2.5H11V6.5A3 3 0 0 1 5 6.5ZM5 3.7H3.35A1.35 1.35 0 0 0 3.35 6.4H5.1M11 3.7H12.65A1.35 1.35 0 0 1 12.65 6.4H10.9M8 9.5L8 13.1M5.25 13.4L10.75 13.4"],
    "undo":["M5.75 3.25L2.5 6.25L5.75 9.25M3 6.25H9.6A3.25 3.25 0 1 1 9.6 12.75H6.25"],
    "vibrate":["M6.5 2.5h3a1.25 1.25 0 0 1 1.25 1.25v8.5a1.25 1.25 0 0 1 -1.25 1.25h-3a1.25 1.25 0 0 1 -1.25 -1.25v-8.5a1.25 1.25 0 0 1 1.25 -1.25ZM2.5 5.2L2.5 10.8M13.5 5.2L13.5 10.8M7.25 11.3L8.75 11.3"],
    "volume":["M2.3 6.1H4.8L8.1 3.2V12.8L4.8 9.9H2.3ZM10.45 5.85A2.85 2.85 0 0 1 10.45 10.15M12.25 4.05A5.25 5.25 0 0 1 12.25 11.95"]
  };

  function buildSvg(name, opts) {
    var variant = (opts && opts.variant) === 'smooth' ? 'smooth' : 'pixel';
    var size = opts && opts.size;
    var label = opts && opts.label;
    var sizeAttr = size
      ? ' width="' + (typeof size === 'number' ? size + 'px' : String(size)) + '" height="' + (typeof size === 'number' ? size + 'px' : String(size)) + '"'
      : ' width="100%" height="100%"';
    var a11yAttr = label
      ? ' role="img" aria-label="' + String(label).replace(/"/g, '&quot;') + '"'
      : ' aria-hidden="true"';

    if (variant === 'smooth') {
      var sm = SMOOTH[name];
      if (!sm) return '';
      var sp = sm[0] || '';
      var fp = sm[1] || '';
      var sw = sm[2] != null ? sm[2] : 1.5;
      var inner = '';
      if (sp) {
        inner += '<path fill="none" stroke="currentColor" stroke-width="' + sw + '" stroke-linecap="round" stroke-linejoin="round" d="' + sp + '"/>';
      }
      if (fp) {
        inner += '<path fill="currentColor" stroke="none" d="' + fp + '"/>';
      }
      return '<svg viewBox="0 0 16 16" fill="none" focusable="false"' + sizeAttr + a11yAttr + '>' + inner + '</svg>';
    }

    var d = PATHS[name];
    if (!d) return '';
    return '<svg viewBox="0 0 16 16" fill="currentColor" shape-rendering="crispEdges" focusable="false"' + sizeAttr + a11yAttr + '><path fill-rule="evenodd" d="' + d + '"/></svg>';
  }

  if (typeof HTMLElement !== 'undefined' && typeof customElements !== 'undefined') {
    class PixelIconElement extends HTMLElement {
      static get observedAttributes() {
        return ['name', 'size', 'label', 'variant'];
      }
      connectedCallback() {
        this._render();
      }
      attributeChangedCallback() {
        if (this.isConnected) this._render();
      }
      _render() {
        var name = this.getAttribute('name') || '';
        var size = this.getAttribute('size');
        var label = this.getAttribute('label');
        var variant = this.getAttribute('variant') || 'pixel';
        if (size) {
          var cssSize = /^\d+(\.\d+)?$/.test(size) ? size + 'px' : size;
          this.style.width = cssSize;
          this.style.height = cssSize;
        }
        if (!this.style.display) {
          this.style.display = 'inline-flex';
        }
        this.innerHTML = buildSvg(name, { label: label, variant: variant });
      }
    }

    if (!customElements.get('pixel-icon')) {
      customElements.define('pixel-icon', PixelIconElement);
    }
  }

  global.PixelIcon = {
    paths: PATHS,
    smooth: SMOOTH,
    names: Object.keys(PATHS),
    variants: ['pixel', 'smooth'],
    renderSvg: buildSvg
  };
})(typeof window !== 'undefined' ? window : globalThis);
