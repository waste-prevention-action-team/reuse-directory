const publishedDoc = (id) => `https://docs.google.com/document/d/e/${id}/pub?embedded=true`

export default {
    // Visible to every visitor. It is protected by the referrer and API
    // restrictions set in Google Cloud Console, not by being secret.
    googleApiKey: 'AIzaSyBYLfMheSwGz3nndwiANOPPDgd7P5kfSl4',
    googleSheetId: '1ll-0uqenPJKsfDULhSI_MLxjTJg3EEvIR6M52R71JfA',

    docs: {
        resources: publishedDoc('2PACX-1vTgTEZC0NNfO9aj5i3z8Kqt3odtjkkRMq8hrelEK6Wgbv4_m3F04JgpY6toETZLOE91DIKQbnyuTYHl'),
        help: publishedDoc('2PACX-1vSZldiYAJ_CHsy5YmdGLriu0OE8f-Qh3uEox9ULDjYDRUeaQCv4PiGOltbtC7RWjIMGjcJXKGTvGQcn'),
        about: publishedDoc('2PACX-1vQ3VLxzPhHJ1rflLoOT-EA4nM8D1k9FuFbGZrdscRX4DxSkFMV-XBdqHCuA-x0TW266NpNj1CeyZlII'),
        contact: publishedDoc('2PACX-1vQOnXo-DzjtkDM6r20Z9AGgNhd5rhW4lAmCukciLaX0v9Zr8ImNSx27xAvEXTBh1PSd7QRswLRWMdeq')
    },

    map: {
        style: 'https://tiles.openfreemap.org/styles/liberty',
        center: [-123.283, 44.567], // longitude first
        zoom: 12.5
    }
}
