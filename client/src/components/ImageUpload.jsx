// FILE:    civic_pulse/client/src/components/ImageUpload.jsx
// MODULE:  Frontend Core
// OWNER:   Member 1
// PURPOSE: Pick a photo (works from phone camera/gallery), shrink it in the
//          browser, upload to Cloudinary, and return the image URL. The database
//          only ever stores that short URL, so the free tier stays small.
//
//          If Cloudinary env vars are not set, it quietly falls back to a plain
//          "paste an image link" box, so nothing breaks before setup.

import { useState } from 'react';

const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;
const hasCloudinary = Boolean(CLOUD_NAME && UPLOAD_PRESET);

// Resize to at most maxDim on the longest side and re-encode as JPEG.
// This is what makes the file small (usually well under ~200 KB).
function compressImage(file, maxDim, quality) {
  return new Promise(function (resolve, reject) {
    const reader = new FileReader();
    reader.onerror = function () {
      reject(new Error('Could not read the file'));
    };
    reader.onload = function (e) {
      const img = new Image();
      img.onerror = function () {
        reject(new Error('That file is not a valid image'));
      };
      img.onload = function () {
        let width = img.width;
        let height = img.height;
        if (width > height && width > maxDim) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else if (height > maxDim) {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        canvas.getContext('2d').drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          function (blob) {
            blob ? resolve(blob) : reject(new Error('Could not compress the image'));
          },
          'image/jpeg',
          quality
        );
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

async function uploadToCloudinary(blob) {
  const form = new FormData();
  form.append('file', blob);
  form.append('upload_preset', UPLOAD_PRESET);

  const res = await fetch('https://api.cloudinary.com/v1_1/' + CLOUD_NAME + '/image/upload', {
    method: 'POST',
    body: form,
  });
  if (!res.ok) {
    throw new Error('Upload failed. Check your Cloudinary upload preset.');
  }
  const data = await res.json();
  // Ask Cloudinary to also auto-pick the best format/quality when delivering.
  return data.secure_url.replace('/upload/', '/upload/f_auto,q_auto/');
}

export default function ImageUpload({ value, onChange, label }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function handleFile(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) {
      return;
    }
    setError('');
    setBusy(true);
    try {
      const small = await compressImage(file, 1600, 0.8);
      const url = await uploadToCloudinary(small);
      onChange(url);
    } catch (err) {
      setError(err.message || 'Could not upload the image');
    } finally {
      setBusy(false);
      event.target.value = ''; // allow choosing the same file again
    }
  }

  // Fallback: no Cloudinary configured → plain link box.
  if (!hasCloudinary) {
    return (
      <div>
        {label && <label>{label}</label>}
        <input
          placeholder="https://… (image link)"
          value={value || ''}
          onChange={function (e) {
            onChange(e.target.value);
          }}
        />
        <span className="field-error" style={{ color: 'var(--ink-muted)' }}>
          Photo upload isn't set up yet — paste an image link for now.
        </span>
      </div>
    );
  }

  return (
    <div>
      {label && <label>{label}</label>}

      {value ? (
        <div style={{ marginBottom: 8 }}>
          <img
            src={value}
            alt=""
            style={{ width: '100%', maxHeight: 200, objectFit: 'cover', borderRadius: 12 }}
            onError={function (e) {
              e.target.style.display = 'none';
            }}
          />
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            style={{ marginTop: 8 }}
            onClick={function () {
              onChange('');
            }}
          >
            Remove photo
          </button>
        </div>
      ) : (
        <input type="file" accept="image/*" onChange={handleFile} disabled={busy} />
      )}

      {busy && (
        <span className="muted" style={{ fontSize: 13, display: 'block', marginTop: 6 }}>
          Uploading…
        </span>
      )}
      {error && <span className="field-error">{error}</span>}
    </div>
  );
}
