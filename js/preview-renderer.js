/**
 * Odraverse BD Suite - Document Preview Renderer
 * Generates exact pixel-faithful HTML for Quotations and Invoices
 */

const DocumentRenderer = {
  formatDate(dateString) {
    if (!dateString) return "";
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return dateString;
      return date.toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric"
      });
    } catch (e) {
      return dateString;
    }
  },

  renderDocumentHTML(doc, company = DEFAULT_COMPANY) {
    const isInvoice = doc.type === "invoice";
    const titleText = isInvoice 
      ? (doc.invoiceTitle || "TAX INVOICE") 
      : (doc.quotationTitle || "SALES QUOTATION");

    const numberLabel = isInvoice ? "Invoice Number" : "Quotation Number";
    const validityLabel = isInvoice ? "Due Date" : "Valid Until";
    const validityDate = isInvoice ? (doc.dueDate || doc.validUntil) : doc.validUntil;

    // Filter active signatories
    const signatories = (doc.signatories && doc.signatories.length > 0)
      ? doc.signatories.filter(s => s.enabled !== false)
      : CO_FOUNDERS;

    // Build items HTML
    const itemsHTML = (doc.items || []).map((item, idx) => `
      <tr>
        <td class="col-sno">${idx + 1}</td>
        <td class="col-desc">${escapeHTML(item.description || "")}</td>
        <td class="col-price">${escapeHTML(item.price || item.totalPrice || "0")}</td>
      </tr>
    `).join("");

    // Build terms HTML
    const termsList = (doc.terms && doc.terms.length > 0)
      ? doc.terms
      : (isInvoice ? DEFAULT_TERMS_INVOICE : DEFAULT_TERMS_QUOTATION);

    const termsHTML = termsList
      .filter(t => t && t.trim() !== "")
      .map(term => `<li>${escapeHTML(term)}</li>`)
      .join("");

    // Build signatories HTML
    const signatoriesHTML = signatories.map(sig => `
      <div class="doc-signature-col">
        <div class="doc-sig-title">${escapeHTML(sig.sectionTitle || "Authorized By")}</div>
        <div class="doc-sig-canvas-box">
          ${this.renderSignatureGraphic(sig)}
        </div>
        <div class="doc-sig-line"></div>
        <div class="doc-sig-name">${escapeHTML(sig.name)}</div>
        <div class="doc-sig-designation">${escapeHTML(sig.role)}</div>
      </div>
    `).join("");

    // Invoice calculation & bank details
    let invoiceExtrasHTML = "";
    if (isInvoice) {
      invoiceExtrasHTML = `
        <div class="doc-invoice-totals">
          <table class="doc-totals-table">
            ${doc.subtotal ? `
              <tr>
                <td class="total-label">Subtotal</td>
                <td class="total-val">₹ ${escapeHTML(doc.subtotal)}</td>
              </tr>
            ` : ""}
            ${doc.discount && doc.discount !== "0" ? `
              <tr>
                <td class="total-label">Discount</td>
                <td class="total-val">- ₹ ${escapeHTML(doc.discount)}</td>
              </tr>
            ` : ""}
            ${doc.taxAmount && doc.taxAmount !== "0" ? `
              <tr>
                <td class="total-label">GST / Tax (${doc.taxRate || 18}%)</td>
                <td class="total-val">+ ₹ ${escapeHTML(doc.taxAmount)}</td>
              </tr>
            ` : ""}
            <tr class="grand-total">
              <td class="total-label">Total Amount</td>
              <td class="total-val">₹ ${escapeHTML(doc.totalAmount || doc.subtotal || "0")}</td>
            </tr>
            ${doc.advancePaid ? `
              <tr>
                <td class="total-label">Advance Received</td>
                <td class="total-val">₹ ${escapeHTML(doc.advancePaid)}</td>
              </tr>
              <tr>
                <td class="total-label">Balance Due</td>
                <td class="total-val" style="color: #DC2626;">₹ ${escapeHTML(doc.balanceDue || "0")}</td>
              </tr>
            ` : ""}
          </table>
        </div>

        <div class="doc-bank-box">
          <div class="doc-bank-info">
            <h4>Bank & Payment Details</h4>
            <div class="doc-bank-grid">
              <div><strong>A/C Name:</strong> ${escapeHTML(company.bankDetails?.accountName || company.legalName)}</div>
              <div><strong>Bank:</strong> ${escapeHTML(company.bankDetails?.bankName || "HDFC Bank")}</div>
              <div><strong>A/C No:</strong> ${escapeHTML(company.bankDetails?.accountNumber || "50200088991234")}</div>
              <div><strong>IFSC Code:</strong> ${escapeHTML(company.bankDetails?.ifscCode || "HDFC0001234")}</div>
              <div><strong>Branch:</strong> ${escapeHTML(company.bankDetails?.branch || "Bhubaneswar")}</div>
              <div><strong>UPI ID:</strong> ${escapeHTML(company.bankDetails?.upiId || "odraverse@hdfcbank")}</div>
            </div>
          </div>
        </div>
      `;
    }

    return `
      <div class="a4-sheet" id="rendered-a4-document">
        <!-- 1. TOP BRAND HEADER -->
        <div class="doc-top-bar">
          <div class="doc-top-left">
            <span class="doc-brand-name">ODRAVERSE</span>
            <span class="doc-brand-tagline">| Creative . Digital . Development . AI . Growth</span>
          </div>
          <div class="doc-top-right">
            ${escapeHTML(company.website || "www.odraverse.com")}
          </div>
        </div>

        <!-- 2. HERO SECTION (TITLE PILL & LOGO BADGE) -->
        <div class="doc-hero-section">
          <div class="doc-title-pill ${isInvoice ? 'invoice-pill' : ''}">
            <h1>${escapeHTML(titleText)}</h1>
          </div>
          <div class="doc-logo-badge">
            <img src="assets/logo.svg" alt="Odraverse Logo" />
          </div>
        </div>

        <!-- 3. METADATA SECTION -->
        <div class="doc-meta-section">
          <div class="doc-meta-left">
            <div class="doc-meta-item">
              <strong>${escapeHTML(numberLabel)}:</strong> ${escapeHTML(doc.docNumber || "A012")}
            </div>
            ${doc.subject ? `
              <div class="doc-meta-item">
                <strong>Branding & Identity:</strong> ${escapeHTML(doc.subject)}
              </div>
            ` : ""}
            <div class="doc-meta-item">
              <strong>Date:</strong> ${this.formatDate(doc.date)}
            </div>
            <div class="doc-meta-item">
              <strong>${escapeHTML(validityLabel)}:</strong> ${this.formatDate(validityDate)}
            </div>
            
            <div class="doc-meta-from">
              <div class="doc-meta-from-title">From:</div>
              <div class="doc-meta-company">${escapeHTML(company.name || "Odraverse")}</div>
              <div>${escapeHTML(company.address || "Patharagadia, Bhubaneswar")}</div>
              <div>Phone: ${escapeHTML(company.phoneFormatted || "+91 9114350201, +91 7873647330")}</div>
              <div>Email: ${escapeHTML(company.email || "hello@odraverse.com")}</div>
            </div>
          </div>

          <div class="doc-meta-right">
            <div class="doc-meta-right-content">
              <div class="doc-meta-to-title">To:</div>
              ${doc.client?.company ? `<div class="doc-client-company">${escapeHTML(doc.client.company)}</div>` : ""}
              ${doc.client?.name ? `<div class="doc-client-name">${escapeHTML(doc.client.name)}</div>` : ""}
              ${doc.client?.address ? `<div>${escapeHTML(doc.client.address)}</div>` : ""}
              ${doc.client?.phone ? `<div>Phone: ${escapeHTML(doc.client.phone)}</div>` : ""}
              ${doc.client?.email ? `<div>Email: ${escapeHTML(doc.client.email)}</div>` : ""}
              ${doc.client?.gstin ? `<div>GSTIN: ${escapeHTML(doc.client.gstin)}</div>` : ""}

              ${isInvoice && doc.status ? `
                <div>
                  <span class="doc-status-badge ${doc.status.toLowerCase()}">Status: ${escapeHTML(doc.status)}</span>
                </div>
              ` : ""}
            </div>
          </div>
        </div>

        <!-- 4. SECTION HEADING & TABLE -->
        <div class="doc-section-heading">
          ${isInvoice ? "ITEMIZED INVOICE DETAILS" : "ITEMIZED QUOTATION DETAILS"}
        </div>

        <div class="doc-table-container">
          <table class="doc-table">
            <thead>
              <tr>
                <th class="col-sno">SI No.</th>
                <th class="col-desc">Item Description</th>
                <th class="col-price">Total Price(In INR)</th>
              </tr>
            </thead>
            <tbody>
              ${itemsHTML || `<tr><td colspan="3" style="text-align:center; padding: 20px; color:#6B7280;">No items added yet</td></tr>`}
            </tbody>
          </table>
        </div>

        ${invoiceExtrasHTML}

        <!-- 5. TERMS AND CONDITIONS -->
        <div class="doc-terms-wrapper">
          <div class="doc-terms-header">
            <span class="doc-terms-pill">TERMS AND CONDITIONS</span>
          </div>
          <div class="doc-terms-box">
            <ul>
              ${termsHTML}
            </ul>
          </div>
        </div>

        <!-- 6. THREE SIGNATORIES -->
        <div class="doc-signatures-grid">
          ${signatoriesHTML}
        </div>

        <!-- 7. FOOTER -->
        <div class="doc-footer-bar">
          <div class="doc-footer-item">${escapeHTML(company.email || "hello@odraverse.com")}</div>
          <div class="doc-footer-item">${escapeHTML(company.allPhonesFormatted || "+91 9114350201, +91 7873647330, +91 9938965598")}</div>
          <div class="doc-footer-item">${escapeHTML(company.fullAddress || "Patharagadia, Bhubaneswar, Odisha")}</div>
        </div>
      </div>
    `;
  },

  renderSignatureGraphic(sig) {
    if (sig.sigSvg) {
      return `<img src="${sig.sigSvg}" alt="${escapeHTML(sig.name)} Signature" />`;
    }
    return `<div class="doc-sig-script-text">${escapeHTML(sig.name)}</div>`;
  }
};

function escapeHTML(str) {
  if (str === null || str === undefined) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
