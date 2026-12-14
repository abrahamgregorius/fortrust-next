// Day-11 task: default Open Graph image (1200x630) built with sharp from the
// real FORTRUST logo — no stock art. Output: public/og-image.jpg (the file
// name already referenced by the EN layout's openGraph/twitter metadata —
// it was a dangling 404 before this script existed).
import sharp from "sharp";

const W = 1200;
const H = 630;

// Background: brand navy gradient + subtle accent bar, drawn as SVG (vector,
// deterministic). Text uses Arial — universally available to librsvg on any
// build machine; the logo itself carries the brand identity.
const background = Buffer.from(`
<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#2a3a6a"/>
      <stop offset="1" stop-color="#1d2a4e"/>
    </linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  <rect x="0" y="${H - 14}" width="${W}" height="14" fill="#b8d434"/>
  <text
    x="${W / 2}" y="${H - 88}"
    text-anchor="middle"
    font-family="Arial, Helvetica, sans-serif"
    font-size="34" font-weight="600" letter-spacing="6"
    fill="#eef1f8"
  >STUDY ABROAD, SIMPLIFIED</text>
  <text
    x="${W / 2}" y="${H - 48}"
    text-anchor="middle"
    font-family="Arial, Helvetica, sans-serif"
    font-size="20" font-weight="400" letter-spacing="2"
    fill="#94a3b8"
  >Konsultan Pendidikan Internasional sejak 1994</text>
</svg>
`);

// White logo on navy: scale 2363x828 -> 640 wide, centered above the tagline.
const logo = await sharp("public/logo-white.png")
    .resize({ width: 640 })
    .png()
    .toBuffer();
const logoMeta = await sharp(logo).metadata();

await sharp({
    create: {
        width: W,
        height: H,
        channels: 4,
        background: { r: 42, g: 58, b: 106, alpha: 1 },
    },
})
    .composite([
        { input: background, left: 0, top: 0 },
        {
            input: logo,
            left: Math.round((W - logoMeta.width) / 2),
            top: Math.round((H - 120 - logoMeta.height) / 2) - 20,
        },
    ])
    .jpeg({ quality: 90 })
    .toFile("public/og-image.jpg");

const meta = await sharp("public/og-image.jpg").metadata();
console.log(`og-default.jpg: ${meta.width}x${meta.height}`);
