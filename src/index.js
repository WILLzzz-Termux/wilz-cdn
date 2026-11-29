
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const axios = require('axios');
const FormData = require('form-data');

const DEFAULT_ENDPOINT = 'https://cdn.wilz.eu.cc/api/upload';
const MAX_FILE_SIZE = 100 * 1024 * 1024;

class WilzCDN {
  constructor(options = {}) {
    this.endpoint = options.endpoint || DEFAULT_ENDPOINT;
    this.maxSize = options.maxSize ?? MAX_FILE_SIZE;
    this.timeout = options.timeout ?? 180000;

    if (!Number.isFinite(this.maxSize) || this.maxSize <= 0) {
      throw new Error('maxSize must be a positive number.');
    }

    this.client = axios.create({
      timeout: this.timeout,
      maxBodyLength: Infinity,
      maxContentLength: Infinity
    });
  }

  async upload(filePath, options = {}) {
    if (typeof filePath !== 'string' || !filePath.trim()) {
      throw new TypeError('A valid file path is required.');
    }

    const absolutePath = path.resolve(filePath);

    let stats;

    try {
      stats = await fs.promises.stat(absolutePath);
    } catch {
      throw new Error(`File not found: ${filePath}`);
    }

    if (!stats.isFile()) {
      throw new Error('Path must point to a file.');
    }

    if (stats.size === 0) {
      throw new Error('Cannot upload an empty file.');
    }

    if (stats.size > this.maxSize) {
      throw new Error(
        `File exceeds the ${this.maxSize / 1024 / 1024} MB limit.`
      );
    }

    const form = new FormData();

    form.append('file', fs.createReadStream(absolutePath), {
      filename: options.filename || path.basename(absolutePath),
      contentType: options.contentType || 'application/octet-stream',
      knownLength: stats.size
    });

    return this._send(form, options);
  }

  async uploadBuffer(buffer, filename = 'upload.bin', options = {}) {
    if (!Buffer.isBuffer(buffer)) {
      throw new TypeError('Input must be a Buffer.');
    }

    if (!buffer.length) {
      throw new Error('Cannot upload an empty buffer.');
    }

    if (buffer.length > this.maxSize) {
      throw new Error('File exceeds the maximum upload size.');
    }

    const form = new FormData();

    form.append('file', buffer, {
      filename,
      contentType: options.contentType || 'application/octet-stream'
    });

    return this._send(form, options);
  }

  async _send(form, options = {}) {
    try {
      const response = await this.client.post(
        this.endpoint,
        form,
        {
          headers: {
            ...form.getHeaders(),
            ...(options.headers || {})
          },
          maxBodyLength: Infinity,
          maxContentLength: Infinity,
          signal: options.signal
        }
      );

      const data = response.data;

      if (
        !data ||
        data.status !== true ||
        !data.result ||
        typeof data.result.url !== 'string' ||
        !data.result.url
      ) {
        throw new Error(
          data?.message || 'Invalid response from Wilz CDN.'
        );
      }

      return {
        status: true,
        result: {
          name: data.result.name || null,
          url: data.result.url
        }
      };
    } catch (error) {
      if (error.response) {
        const message =
          error.response.data?.message ||
          error.response.statusText ||
          'Upload failed';

        throw new Error(
          `Wilz CDN Error ${error.response.status}: ${message}`
        );
      }

      throw error;
    }
  }
}

const defaultClient = new WilzCDN();

module.exports = {
  WilzCDN,
  upload: (...args) => defaultClient.upload(...args),
  uploadBuffer: (...args) => defaultClient.uploadBuffer(...args),
  MAX_FILE_SIZE,
  DEFAULT_ENDPOINT
};
