# Wavecore for Mac: website

The website of Wavecore for Mac, an audio player by Alien Dept. It is published with GitHub Pages at <https://aliendept.github.io/wavecore-for-mac/>.

| File | Content |
|---|---|
| `index.html` | Home page |
| `help/index.html` | Help and contact |
| `privacy/index.html` | Privacy policy |
| `404.html` | Shown for addresses that do not exist |
| `style.css` | The only stylesheet |
| `glass.js` | Draws the silk and the glass, and turns the home page into a stack of cards |
| `fonts/` | Dimica, under the SIL Open Font License, the same as on the website of Wavecore for iPhone |
| `images/` | The icon of the app in several sizes |

Plain HTML and CSS, and one script without libraries that draws the background with WebGL. Without WebGL or scripts, the background is a still gradient. There is no build step, and the pages load nothing from other servers. Links between them are relative. Only `404.html` uses links that begin with `/wavecore-for-mac/`, because it is shown for addresses in any folder.

The pages of this site and of Wavecore for iPhone melt into each other with cross-document view transitions, which works because both have the same origin.

When `style.css` or `glass.js` changes, raise the number behind `?v=` in all four pages, so that browsers do not use an old copy.

When the privacy policy changes, its date at the top has to change as well.

To look at the pages on your own computer, put this folder under the name `wavecore-for-mac` into another one, start `python3 -m http.server` there and open <http://localhost:8000/wavecore-for-mac/>.

Questions about the app: <aliendept.studio@gmail.com>
