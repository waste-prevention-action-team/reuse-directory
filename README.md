## ReUse Directory

A directory of places that reuse, recycle, or repair goods in and around Corvallis, OR, served at
https://waste-prevention.sustainablecorvallis.org/.

![screenshot](docs/screenshot_a.png)

### How it works

This is a static site on GitHub Pages with no server. When it opens, the browser reads:

- **The Google Sheet**, for all items and places, through the Google Sheets API (`src/data.js`).
- **Published Google Docs**, for the "Unique ReUse and Recycling Opportunities" tab and the Contact, How to Use and
  About pages (`src/components/DocFrame.jsx`).
- **Map tiles** from [OpenFreeMap](https://openfreemap.org/), which needs no API key.

Edits to the sheet or the docs appear on the site without a deploy. All ids and addresses are in `src/config.js`.

### The Google Sheet

The sheet must be readable by anyone with the link. The first row of each tab holds the column names, which the code
looks up by name.

| Tab          | Columns the site uses                                              | Notes                                                      |
|--------------|--------------------------------------------------------------------|------------------------------------------------------------|
| `Items`      | Id, Item, Category, Description                                    |                                                            |
| `Locations`  | Id, Location, Address, Website, Phone, Email, Hours, Notes, LatLng | LatLng looks like `44.5640, -123.2620`; blank means no pin |
| `Relations`  | Id, Item, Location, Reuse, Recycle, Repair, Hazardous              | Item and Location hold ids; the last four hold `y`         |
| `Categories` | Item Categories                                                    | The Locations column is not used                           |

Rows with a missing name are ignored. Relations pointing at a deleted item or location are skipped and listed in the
browser console.

To fill in LatLng, use **Directory > Fill in missing map locations** in the sheet's menu. The script behind it is
[docs/geocode.gs](docs/geocode.gs). Dragging a LatLng cell down does not work: Sheets counts up the last digit.

### The Google Docs

Each doc is shared with File > Share > Publish to web. The published link in `src/config.js` does not reveal the
editable doc, so keep the originals somewhere the whole team can find. Deleting a doc breaks its page; to replace one,
publish the new doc and change its id in `src/config.js`.

### Development

Needs the Node version in `.nvmrc`.

```
npm install
npm start       # http://localhost:5173
npm test
npm run lint
```

The Google API key only accepts requests from allowed sites. To load data locally, `http://localhost:5173/*` must be in
the key's website restrictions in the [Google Cloud Console](https://console.cloud.google.com/apis/credentials). The key
is visible to every visitor, so keep it restricted to these sites and to the Google Sheets API.

### Deploy

`npm run deploy` lints, tests, builds, and pushes `build` to the `gh-pages` branch. `public/CNAME` holds the custom domain.

The build adds a Content Security Policy that only allows the hosts listed in `vite.config.js`. If you add a new outside
service, such as another map provider, add its host there. The dev server does not apply the policy, so check with
`npm run build && npm run preview`.

### Contributors

- [Kaveh Karimi (ka7eh)](https://github.com/ka7eh)

### Acknowledgements

This project was conducted by [Corvallis Sustainability Coalition](https://sustainablecorvallis.org/) and funded by
[Oregon Department of Environmental Quality](https://www.oregon.gov/DEQ)
