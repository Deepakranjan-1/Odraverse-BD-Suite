# 🌟 Odraverse BD Suite

A business development and document generation web application for **Odraverse**, built to generate **Sales Quotations** and **Tax/Proforma Invoices** with pixel-perfect fidelity matching company branding.

---

## ✨ Features

- 🎨 **Odraverse Dark & Yellow Theme**: Sleek, high-contrast dark UI (`#090A0F` / `#131722`) with electric yellow/gold accents (`#FFDE38`) matching [odraverse.com](https://odraverse.com).
- 📄 **100% Faithful Document Replica**:
  - Exact match of the Odraverse Sales Quotation reference design (Header banner, logo badge, meta grid, itemized table, yellow terms box, and 3 co-founder signatures).
  - Clean, professional Tax/Proforma Invoice template with automatic subtotal, discount, GST/tax calculations, advance received, balance due, and bank/UPI payment credentials.
- ⚡ **Live Real-Time A4 Split Preview**: Edits made in the form reflect immediately on the right-hand A4 sheet with responsive zoom controls (50% – 150%, Fit).
- 🗂️ **Client Directory (CRM)**: Save and organize client contacts for instant 1-click quotation and invoice pre-filling.
- 📦 **Service Catalog & Quick Rate Card**: Pre-loaded with Odraverse services (Digital Marketing, Animated Content, Reel Edits, Email Marketing, YouTube Video Edits, Festival Content, Website Development, AI Automations, Branding) with 1-click insertion into documents.
- ✍️ **Co-Founder Signatures**:
  - **Prepared By**: *Krutibandhu Bhol* (Co-founder, Creative & AI Head)
  - **Managed By**: *Deepak Ranjan Sahoo* (Co-founder & Branding Head)
  - **Approved By**: *Ashish Kumar Dawada* (Co-founder & Development Head)
- 💾 **Local Storage & Backup**: Save drafts, duplicate previous quotes, filter by client or status, and export/import full JSON database backups.
- 📥 **Export Options**:
  - **Download PDF**: Vector-crisp A4 PDF download.
  - **Print**: Dedicated print layout (`@media print`) without browser UI artifacts.
  - **WhatsApp Share**: Pre-formatted professional message ready to send to clients.

---

## 🚀 How to Run Locally

### Option 1: Direct Node.js Server (Recommended)
Open your terminal in this folder and run:
```bash
npm start
```
or
```bash
node server.js
```
Then open your browser at **[http://localhost:3000](http://localhost:3000)**.

### Option 2: Open directly in any browser
You can also directly double-click `index.html` in file explorer to run offline.

---

## 📁 Project Structure

```
Odraverse BD Suite/
├── index.html              # Main application shell & view switcher
├── server.js               # Zero-dependency local Node.js server
├── package.json            # npm package configuration
├── README.md               # Documentation & setup guide
├── css/
│   ├── app.css             # Dark & Yellow application interface styling
│   ├── document.css        # Exact A4 print & preview stylesheet
│   └── responsive.css      # Fluid responsive mobile/tablet layout
├── js/
│   ├── app.js              # Application controller & event bindings
│   ├── data.js             # Initial Odraverse presets, services & team info
│   ├── storage.js          # LocalStorage persistence & JSON backup
│   ├── quotation-builder.js# Form builder & calculation engine
│   ├── preview-renderer.js # Exact HTML document generator
│   ├── client-manager.js   # Client CRM & Service catalog manager
│   └── pdf-export.js       # PDF export, printing & WhatsApp sharing
└── assets/
    ├── logo.svg            # Odraverse official brand vector logo
    ├── sig_krutibandhu.svg # Signature for Krutibandhu Bhol
    ├── sig_deepak.svg      # Signature for Deepak Ranjan Sahoo
    └── sig_ashish.svg      # Signature for Ashish Kumar Dawada
```
