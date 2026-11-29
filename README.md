
# wilz-cdn

A simple Node.js library for uploading images, videos, audio and files to Wilz CDN.

## Installation

```bash
npm install wilz-cdn
```

## CommonJS

```javascript
const { upload } = require('wilz-cdn');

async function main() {
  try {
    const response = await upload('./image.jpg');

    console.log('Filename:', response.result.name);
    console.log('URL:', response.result.url);
  } catch (error) {
    console.error(error.message);
  }
}

main();
```

## ES Modules

```javascript
import { upload } from 'wilz-cdn';

const response = await upload('./video.mp4');

console.log(response.result.url);
```

## Upload Buffer

```javascript
const { uploadBuffer } = require('wilz-cdn');
const fs = require('node:fs');

async function main() {
  const buffer = fs.readFileSync('./photo.png');

  const result = await uploadBuffer(buffer, 'photo.png');

  console.log(result.result.url);
}

main();
```

## Custom Configuration

```javascript
const { WilzCDN } = require('wilz-cdn');

const cdn = new WilzCDN({
  endpoint: 'https://cdn.wilz.eu.cc/api/upload',
  maxSize: 100 * 1024 * 1024,
  timeout: 180000
});

async function main() {
  const result = await cdn.upload('./video.mp4');

  console.log(result);
}

main();
```

## Upload Options

```javascript
await upload('./image.jpg', {
  filename: 'custom-name.jpg',
  contentType: 'image/jpeg',
  signal: undefined
});
```

## Supported Media

- Images: JPG, JPEG, PNG, GIF, WEBP, SVG, BMP, HEIC
- Videos: MP4, MOV, MKV, WEBM, AVI
- Audio: MP3, WAV, OGG, FLAC
- Other files: Subject to CDN server support.

Maximum file size: 100 MB.

## Response

```json
{
  "status": true,
  "result": {
    "name": "abc.jpg",
    "url": "https://cdn.example.com/abc.jpg"
  }
}
```

## License

MIT © WILLzzz-Termux