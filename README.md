# Squeeze

כלי בעברית לדחיסת תמונות וסרטונים בדפדפן. הקבצים מעובדים במכשיר של המשתמש.

## Running locally

Run `python3 -m http.server 8000` from the repository root and open http://localhost:8000 in a recent Chrome browser. Video encoding depends on WebCodecs support.

## Deployment

Static site, no build step. Use the repository root as the output directory and serve over HTTPS. On Vercel choose Other.

## Dependencies

See [licenses.txt](./licenses.txt). Media processing uses [Mediabunny 1.66.8](https://www.npmjs.com/package/mediabunny/v/1.66.8). ZIP downloads use fflate. Hebrew typeface: Heebo.
