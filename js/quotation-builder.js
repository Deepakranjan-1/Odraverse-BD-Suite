/**
 * Odraverse BD Suite - Form Builder & Calculation Engine
 */

const QuotationBuilder = {
  currentDoc: null,

  init(docToLoad = null) {
    if (docToLoad) {
      this.currentDoc = JSON.parse(JSON.stringify(docToLoad));
    } else {
      this.currentDoc = this.createNewDocState("quotation");
    }
    this.renderFormFields();
    this.updatePreview();
  },

  createNewDocState(type = "quotation") {
    const today = new Date().toISOString().slice(0, 10);
    const nextWeek = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
    const settings = StorageManager.getSettings();

    const isInvoice = type === "invoice";
    const prefix = isInvoice ? (settings.defaultInvoicePrefix || "INV-2026-") : (settings.defaultQuotationPrefix || "A");
    const numRandom = isInvoice ? String(Math.floor(100 + Math.random() * 900)) : String(Math.floor(10 + Math.random() * 90));
    const defaultNum = `${prefix}${numRandom}`;

    return {
      id: null,
      type: type,
      docNumber: defaultNum,
      subject: isInvoice ? "Monthly Marketing & Creative Retainer" : "Branding & Identity: Travel Consultant",
      date: today,
      validUntil: nextWeek,
      dueDate: nextWeek,
      status: isInvoice ? "Pending" : "Sent",
      client: {
        id: "",
        name: "",
        company: "",
        address: "",
        phone: "",
        email: "",
        gstin: ""
      },
      items: [
        { id: "itm-" + Date.now(), description: "Digital Marketing", price: "12999/Monthly" },
        { id: "itm-" + (Date.now() + 1), description: "Graphics and Content (Only Animated Content)", price: "5000/Monthly" },
        { id: "itm-" + (Date.now() + 2), description: "Reel Edits", price: "500 Per Reel" }
      ],
      subtotal: "17,999",
      discount: "0",
      taxRate: "18",
      taxAmount: "0",
      totalAmount: "17,999",
      advancePaid: "0",
      balanceDue: "17,999",
      terms: isInvoice ? [...DEFAULT_TERMS_INVOICE] : [...DEFAULT_TERMS_QUOTATION],
      signatories: JSON.parse(JSON.stringify(CO_FOUNDERS))
    };
  },

  setDocType(type) {
    if (this.currentDoc.type === type) return;
    this.currentDoc.type = type;
    if (type === "invoice") {
      this.currentDoc.terms = [...DEFAULT_TERMS_INVOICE];
      if (this.currentDoc.docNumber.startsWith("A")) {
        this.currentDoc.docNumber = "INV-2026-" + Math.floor(100 + Math.random() * 900);
      }
    } else {
      this.currentDoc.terms = [...DEFAULT_TERMS_QUOTATION];
      if (this.currentDoc.docNumber.startsWith("INV-")) {
        this.currentDoc.docNumber = "A0" + Math.floor(10 + Math.random() * 90);
      }
    }
    this.renderFormFields();
    this.updatePreview();
  },

  renderFormFields() {
    const doc = this.currentDoc;
    const isInvoice = doc.type === "invoice";

    // Set doc switch buttons
    const btnQuo = document.getElementById("btn-type-quotation");
    const btnInv = document.getElementById("btn-type-invoice");
    if (btnQuo && btnInv) {
      if (isInvoice) {
        btnQuo.classList.remove("active");
        btnInv.classList.add("active");
      } else {
        btnQuo.classList.add("active");
        btnInv.classList.remove("active");
      }
    }

    // Header inputs
    setValue("doc-number-input", doc.docNumber || "");
    setValue("doc-subject-input", doc.subject || "");
    setValue("doc-date-input", doc.date || "");
    setValue("doc-validity-input", isInvoice ? (doc.dueDate || doc.validUntil || "") : (doc.validUntil || ""));

    // Label for validity
    const validityLabel = document.getElementById("doc-validity-label");
    if (validityLabel) {
      validityLabel.innerText = isInvoice ? "Payment Due Date" : "Valid Until Date";
    }

    // Invoice Specific fields visibility
    const invoiceFieldsCard = document.getElementById("invoice-specific-card");
    if (invoiceFieldsCard) {
      invoiceFieldsCard.style.display = isInvoice ? "block" : "none";
    }

    // Client fields
    ClientManager.populateClientDropdown(doc.client?.id || "");
    setValue("client-company-input", doc.client?.company || "");
    setValue("client-name-input", doc.client?.name || "");
    setValue("client-address-input", doc.client?.address || "");
    setValue("client-phone-input", doc.client?.phone || "");
    setValue("client-email-input", doc.client?.email || "");

    // Invoice Calculation fields
    if (isInvoice) {
      setValue("inv-subtotal-input", doc.subtotal || "");
      setValue("inv-discount-input", doc.discount || "0");
      setValue("inv-taxrate-input", doc.taxRate || "18");
      setValue("inv-taxamount-input", doc.taxAmount || "0");
      setValue("inv-total-input", doc.totalAmount || "");
      setValue("inv-advance-input", doc.advancePaid || "0");
      setValue("inv-balance-input", doc.balanceDue || "");
      setValue("inv-status-select", doc.status || "Pending");
    }

    // Render items list
    this.renderItemsList();

    // Render quick catalog pills
    this.renderCatalogPills();

    // Render terms list
    this.renderTermsList();

    // Render signatories cards
    this.renderSignatoriesSelectors();
  },

  renderItemsList() {
    const container = document.getElementById("items-rows-container");
    if (!container) return;

    container.innerHTML = this.currentDoc.items.map((it, idx) => `
      <div class="item-row" data-id="${it.id}">
        <div class="row-handle">${idx + 1}</div>
        <input type="text" class="form-input item-desc-input" placeholder="Service description..." 
               value="${escapeHTML(it.description)}" oninput="QuotationBuilder.updateItemField('${it.id}', 'description', this.value)" />
        <input type="text" class="form-input item-price-input" placeholder="Price (e.g. 5000/Monthly)" 
               value="${escapeHTML(it.price)}" oninput="QuotationBuilder.updateItemField('${it.id}', 'price', this.value)" />
        <button class="btn-remove-row" onclick="QuotationBuilder.removeItemRow('${it.id}')" title="Remove item">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
        </button>
      </div>
    `).join("");
  },

  renderCatalogPills() {
    const container = document.getElementById("catalog-pills-container");
    if (!container) return;

    const services = StorageManager.getServices();
    container.innerHTML = services.slice(0, 8).map(srv => `
      <button class="catalog-pill" onclick="QuotationBuilder.addItemFromCatalog('${srv.id}')">
        <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>
        ${escapeHTML(srv.name)} (${escapeHTML(srv.defaultRate)})
      </button>
    `).join("");
  },

  renderTermsList() {
    const container = document.getElementById("terms-rows-container");
    if (!container) return;

    container.innerHTML = (this.currentDoc.terms || []).map((term, idx) => `
      <div class="term-row">
        <input type="text" class="form-input" value="${escapeHTML(term)}" 
               oninput="QuotationBuilder.updateTermField(${idx}, this.value)" />
        <button class="btn-remove-row" onclick="QuotationBuilder.removeTermRow(${idx})" title="Remove term">
          <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
        </button>
      </div>
    `).join("");
  },

  renderSignatoriesSelectors() {
    const container = document.getElementById("signatories-selectors-container");
    if (!container) return;

    container.innerHTML = (this.currentDoc.signatories || CO_FOUNDERS).map(sig => {
      const isSelected = sig.enabled !== false;
      return `
        <div class="sig-toggle-card ${isSelected ? 'selected' : ''}" onclick="QuotationBuilder.toggleSignatory('${sig.id}')">
          <div class="sig-toggle-top">
            <span class="sig-toggle-label">${escapeHTML(sig.sectionTitle || "Signatory")}</span>
            <input type="checkbox" ${isSelected ? 'checked' : ''} onclick="event.stopPropagation(); QuotationBuilder.toggleSignatory('${sig.id}')" />
          </div>
          <div class="sig-toggle-name">${escapeHTML(sig.name)}</div>
          <div class="sig-toggle-role">${escapeHTML(sig.role)}</div>
        </div>
      `;
    }).join("");
  },

  // Handlers for dynamic items
  addItemRow() {
    const newItem = {
      id: "itm-" + Date.now(),
      description: "",
      price: ""
    };
    this.currentDoc.items.push(newItem);
    this.renderItemsList();
    this.autoCalculateInvoiceTotals();
    this.updatePreview();
  },

  addItemFromCatalog(serviceId) {
    const services = StorageManager.getServices();
    const srv = services.find(s => s.id === serviceId);
    if (!srv) return;

    this.currentDoc.items.push({
      id: "itm-" + Date.now(),
      description: srv.name,
      price: srv.defaultRate
    });
    this.renderItemsList();
    this.autoCalculateInvoiceTotals();
    this.updatePreview();
    App.showToast(`Added ${srv.name}`);
  },

  removeItemRow(itemId) {
    this.currentDoc.items = this.currentDoc.items.filter(it => it.id !== itemId);
    this.renderItemsList();
    this.autoCalculateInvoiceTotals();
    this.updatePreview();
  },

  updateItemField(itemId, field, value) {
    const item = this.currentDoc.items.find(it => it.id === itemId);
    if (item) {
      item[field] = value;
      this.autoCalculateInvoiceTotals();
      this.updatePreview();
    }
  },

  // Terms Handlers
  addTermRow() {
    if (!this.currentDoc.terms) this.currentDoc.terms = [];
    this.currentDoc.terms.push("New term / condition...");
    this.renderTermsList();
    this.updatePreview();
  },

  updateTermField(index, value) {
    if (this.currentDoc.terms && this.currentDoc.terms[index] !== undefined) {
      this.currentDoc.terms[index] = value;
      this.updatePreview();
    }
  },

  removeTermRow(index) {
    if (this.currentDoc.terms) {
      this.currentDoc.terms.splice(index, 1);
      this.renderTermsList();
      this.updatePreview();
    }
  },

  toggleSignatory(sigId) {
    const sig = (this.currentDoc.signatories || CO_FOUNDERS).find(s => s.id === sigId);
    if (sig) {
      sig.enabled = sig.enabled === false ? true : false;
      this.renderSignatoriesSelectors();
      this.updatePreview();
    }
  },

  // Auto-calculate invoice numeric values if prices contain numbers
  autoCalculateInvoiceTotals() {
    if (this.currentDoc.type !== "invoice") return;

    let subtotalNum = 0;
    let hasNumericPrice = false;

    this.currentDoc.items.forEach(it => {
      const cleanNum = (it.price || "").replace(/[^0-9.]/g, "");
      if (cleanNum) {
        const val = parseFloat(cleanNum);
        if (!isNaN(val)) {
          subtotalNum += val;
          hasNumericPrice = true;
        }
      }
    });

    if (hasNumericPrice) {
      this.currentDoc.subtotal = formatCurrency(subtotalNum);
      const discountVal = parseFloat((this.currentDoc.discount || "0").replace(/[^0-9.]/g, "")) || 0;
      const taxRate = parseFloat(this.currentDoc.taxRate || "0") || 0;
      
      const discountedSubtotal = Math.max(0, subtotalNum - discountVal);
      const taxAmount = (discountedSubtotal * taxRate) / 100;
      const totalAmount = discountedSubtotal + taxAmount;
      const advancePaid = parseFloat((this.currentDoc.advancePaid || "0").replace(/[^0-9.]/g, "")) || 0;
      const balanceDue = Math.max(0, totalAmount - advancePaid);

      this.currentDoc.taxAmount = taxAmount > 0 ? formatCurrency(taxAmount) : "0";
      this.currentDoc.totalAmount = formatCurrency(totalAmount);
      this.currentDoc.balanceDue = formatCurrency(balanceDue);

      setValue("inv-subtotal-input", this.currentDoc.subtotal);
      setValue("inv-taxamount-input", this.currentDoc.taxAmount);
      setValue("inv-total-input", this.currentDoc.totalAmount);
      setValue("inv-balance-input", this.currentDoc.balanceDue);
    }
  },

  // Sync Form inputs into State
  syncFormToState() {
    const doc = this.currentDoc;
    doc.docNumber = getValue("doc-number-input");
    doc.subject = getValue("doc-subject-input");
    doc.date = getValue("doc-date-input");
    doc.validUntil = getValue("doc-validity-input");
    doc.dueDate = getValue("doc-validity-input");

    doc.client.company = getValue("client-company-input");
    doc.client.name = getValue("client-name-input");
    doc.client.address = getValue("client-address-input");
    doc.client.phone = getValue("client-phone-input");
    doc.client.email = getValue("client-email-input");

    if (doc.type === "invoice") {
      doc.subtotal = getValue("inv-subtotal-input");
      doc.discount = getValue("inv-discount-input");
      doc.taxRate = getValue("inv-taxrate-input");
      doc.taxAmount = getValue("inv-taxamount-input");
      doc.totalAmount = getValue("inv-total-input");
      doc.advancePaid = getValue("inv-advance-input");
      doc.balanceDue = getValue("inv-balance-input");
      doc.status = getValue("inv-status-select");
    }
  },

  // Live Preview update
  updatePreview() {
    this.syncFormToState();
    const container = document.getElementById("document-preview-target");
    if (!container) return;

    const company = StorageManager.getCompany();
    container.innerHTML = DocumentRenderer.renderDocumentHTML(this.currentDoc, company);
  }
};

function getValue(id) {
  const el = document.getElementById(id);
  return el ? el.value : "";
}

function setValue(id, val) {
  const el = document.getElementById(id);
  if (el) el.value = val;
}

function formatCurrency(num) {
  return Number(num).toLocaleString('en-IN', { maximumFractionDigits: 2 });
}
