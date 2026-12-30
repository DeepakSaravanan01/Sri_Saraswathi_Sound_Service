# Sri Saraswathi Sound Service

A responsive, single-page website for Sri Saraswathi Sound Service in Kovilpatti, Tamil Nadu. It uses the supplied local images (`ssss.png`, `img1.jpeg`, `img2.jpeg`, `img3.jpeg`) and requires no build step.

## Run locally

Open `index.html` in a browser, or serve the folder locally. For example, with Python installed:

```powershell
python -m http.server 8000
```

Then open `http://localhost:8000`.

## Features

- Responsive navigation, sections and contact actions.
- Service cards and gallery use the supplied imagery.
- Gallery category filters and a full-screen lightbox with keyboard controls.
- Enquiry form checks required fields and opens a WhatsApp message addressed to the published business number. No enquiry is stored by this site.
- LocalBusiness JSON-LD and local search metadata.
- Reduced-motion support.

## Content and deployment

Replace the supplied demonstration photographs with approved event photographs, keeping the filenames or updating their references in `index.html` and `script.js`. The gallery currently contains three supplied images and does not claim they are business event photographs.

Publish the folder on any static hosting service that supports HTTPS. Google Fonts are loaded from Google Fonts; the site otherwise uses local assets. Update metadata and the map search URL if the business's exact public address becomes available.

## Backend configuration

This project is a static frontend and has no Next.js, database, admin dashboard, authentication, upload service or server-side form endpoint. The enquiry form hands off to WhatsApp and validates in the browser. To add stored enquiries or email delivery, connect a server endpoint and configure its database and mail credentials as server-only environment variables before collecting submissions.
