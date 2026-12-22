/**
 * Adds a "Directory" menu to the sheet that fills in map locations.
 *
 * Install: in the Google Sheet open Extensions > Apps Script, add a new script
 * file, paste this in, save, and reload the sheet. If the project already has
 * an onOpen function, move the createMenu lines into it instead, because only
 * one onOpen can run.
 *
 * The next line limits the script's access to this spreadsheet.
 * @OnlyCurrentDoc
 */
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Directory')
    .addItem('Fill in missing map locations', 'fillMissingLocations')
    .addToUi();
}

/** Looks up every Locations row that has an address but no usable LatLng. */
function fillMissingLocations() {
  const sheet = SpreadsheetApp.getActive().getSheetByName('Locations');
  const rows = sheet.getDataRange().getDisplayValues();
  const header = rows[0].map((name) => name.trim());
  const nameColumn = header.indexOf('Location');
  const addressColumn = header.indexOf('Address');
  const latLngColumn = header.indexOf('LatLng');
  if ([nameColumn, addressColumn, latLngColumn].includes(-1)) {
    SpreadsheetApp.getUi().alert('The Locations tab needs columns named Location, Address and LatLng.');
    return;
  }

  // Prefer matches around Corvallis for addresses without a city.
  const geocoder = Maps.newGeocoder().setRegion('us').setBounds(44.2, -123.7, 44.9, -122.7);
  const filled = [];
  const check = [];
  const notFound = [];

  rows.forEach((row, index) => {
    if (index === 0 || isLatLng(row[latLngColumn])) return;
    const address = row[addressColumn].trim();
    if (!address) return;
    const label = `Row ${index + 1}: ${row[nameColumn]}`;
    // PO boxes and notes such as "see website" are not places on a map.
    if (!/\d/.test(address) || /^p\.?\s*o\.?\s*box/i.test(address)) {
      notFound.push(label);
      return;
    }
    const response = geocoder.geocode(address);
    if (response.status !== 'OK') {
      notFound.push(`${label} (${response.status})`);
      return;
    }
    const result = response.results[0];
    const { lat, lng } = result.geometry.location;
    sheet.getRange(index + 1, latLngColumn + 1).setValue(`${lat}, ${lng}`);
    (result.partial_match ? check : filled).push(`${label} → ${result.formatted_address}`);
  });

  const section = (title, lines) => (lines.length ? `${title}\n${lines.join('\n')}\n\n` : '');
  SpreadsheetApp.getUi().alert(
    section('Filled in:', filled) +
    section('Filled in, but please check the address:', check) +
    section('Left blank, no street address found:', notFound) ||
    'Every address already has a map location.'
  );
}

function isLatLng(value) {
  const parts = value.split(',').map((part) => part.trim());
  return parts.length === 2 &&
    parts.every((part) => part !== '' && isFinite(part)) &&
    Math.abs(parts[0]) <= 90 &&
    Math.abs(parts[1]) <= 180;
}
