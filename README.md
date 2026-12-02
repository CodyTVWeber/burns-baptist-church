# Burns Baptist Church

Static site for **Burns Baptist Church**, 2308 Hwy 96, Burns, TN 37029. Pastor Aaron “A.T.” Terlecki.

HTML / CSS / JS only. GitHub Pages. No npm, no bundler.

## Run locally

```bash
python3 -m http.server 8080
```

Open http://127.0.0.1:8080

## Check JS

```bash
node --check js/site.js
```

## Watch and Follow feeds

The home page has compact YouTube and Facebook sections. The YouTube Data API key is already in `data-youtube-api-key` on the `#watch` section in `index.html`. Keep that key restricted to `https://codytvweber.github.io/*` and to YouTube Data API v3.

One free value is still empty:

| Attribute | What to paste |
|---|---|
| `data-facebook-app-id` | Meta App ID. Create a free app at [Meta for Developers](https://developers.facebook.com/), then add this site’s domain under the app’s site URL / app domains. |

Already filled for Burns Baptist Church:

| Attribute | Value |
|---|---|
| `data-youtube-channel-id` | `UCYEED3mai1PJ6yWgzKr-k9g` (`@burnsbaptistchurch-burnstn1436`) |
| `data-youtube-uploads-playlist` | `UUYEED3mai1PJ6yWgzKr-k9g` |
| `data-facebook-page-url` | `https://www.facebook.com/p/Burns-Baptist-Church-61585569585817/` |

Each feed tries the full version, then the free embed, then a link card. A browser warning is logged when it steps down to the embed, and an error is logged when it steps down to the card. On the live GitHub Pages site, YouTube lists the three latest uploads. Choosing a recording opens it across the page. Anywhere else, the key’s website restriction blocks the API and the section shows the uploads playlist until a recording starts, then opens that player across the page. If that player does not start, an **Open YouTube** card links to the church channel. Facebook shows the Page Plugin when the App ID works, then tries the same plugin without an App ID, then an **Open Facebook** card.

## Pages

| File | Role |
|---|---|
| `index.html` | Home — welcome, times, church family, what we believe |
| `visit.html` | Visit — directions, what to expect, children’s ministry, YOKE |
| `about.html` | About — church leadership and the 2015 story |
| `mission.html` | On Mission — photos and ministries we support |
| `404.html` | Simple not-found |

Live (after Pages enable): https://codytvweber.github.io/burns-baptist-church/
