/**
 * Odraverse BD Suite - Main Application Controller
 */

const App = {
  currentView: "builder", // "builder", "documents", "clients", "services", "settings"
  zoomLevel: 100,

  init() {
    StorageManager.init();
    this.bindEvents();
    this.updateSidebarStats();

    // Check URL or default to quotation builder
    this.switchView("builder");
    QuotationBuilder.init();

    // Populate initial views
    this.renderDocumentsList();
  },

  bindEvents() {
    // Zoom buttons
    document.getElementById("btn-zoom-in")?.addEventListener("click", () => this.adjustZoom(10));
    document.getElementById("btn-zoom-out")?.addEventListener("click", () => this.adjustZoom(-10));
    document.getElementById("btn-zoom-reset")?.addEventListener("click", () => this.setZoom(100));

    // Client dropdown in builder
    document.getElementById("builder-client-select")?.addEventListener("change", (e) => {
      const val = e.target.value;
      if (val === "new") {
        this.openEditClientModal();
      } else if (val) {
        const client = StorageManager.getClientById(val);
        if (client) {
          QuotationBuilder.currentDoc.client = { ...client };
          setValue("client-company-input", client.company || "");
          setValue("client-name-input", client.name || "");
          setValue("client-address-input", client.address || "");
          setValue("client-phone-input", client.phone || "");
          setValue("client-email-input", client.email || "");
          QuotationBuilder.updatePreview();
          this.showToast(`Selected client: ${client.company || client.name}`);
        }
      }
    });

    // Form live input sync
    const liveInputIds = [
      "doc-number-input", "doc-subject-input", "doc-date-input", "doc-validity-input",
      "client-company-input", "client-name-input", "client-address-input", "client-phone-input", "client-email-input",
      "inv-subtotal-input", "inv-discount-input", "inv-taxrate-input", "inv-taxamount-input", "inv-total-input", "inv-advance-input", "inv-balance-input", "inv-status-select"
    ];

    liveInputIds.forEach(id => {
      document.getElementById(id)?.addEventListener("input", () => {
        QuotationBuilder.updatePreview();
      });
      document.getElementById(id)?.addEventListener("change", () => {
        QuotationBuilder.updatePreview();
      });
    });

    // Mobile sidebar toggle
    document.getElementById("mobile-menu-toggle")?.addEventListener("click", () => {
      document.querySelector(".app-sidebar")?.classList.toggle("open");
    });

    // Global keyboard shortcuts
    window.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "s") {
        e.preventDefault();
        this.saveCurrentDocument();
      }
      if ((e.ctrlKey || e.metaKey) && e.key === "p") {
        e.preventDefault();
        PDFExport.printDoc();
      }
    });
  },

  // View Navigation
  switchView(viewName) {
    this.currentView = viewName;

    // Update Nav active classes
    document.querySelectorAll(".nav-item").forEach(item => {
      item.classList.toggle("active", item.getAttribute("data-view") === viewName);
    });

    // Update views container
    const viewContainers = {
      builder: document.getElementById("view-builder"),
      documents: document.getElementById("view-documents"),
      clients: document.getElementById("view-clients"),
      services: document.getElementById("view-services"),
      settings: document.getElementById("view-settings")
    };

    Object.keys(viewContainers).forEach(key => {
      if (viewContainers[key]) {
        viewContainers[key].style.display = (key === viewName) ? "flex" : "none";
      }
    });

    // Refresh view data
    if (viewName === "documents") this.renderDocumentsList();
    if (viewName === "clients") ClientManager.renderClientTable();
    if (viewName === "services") ClientManager.renderServiceCatalog();
    if (viewName === "settings") this.loadSettingsForm();

    // Close mobile menu
    document.querySelector(".app-sidebar")?.classList.remove("open");
  },

  // Document Type switch in Builder
  setBuilderType(type) {
    QuotationBuilder.setDocType(type);
    const title = type === "invoice" ? "Invoice Generator" : "Quotation Generator";
    const headerEl = document.getElementById("builder-view-header-title");
    if (headerEl) headerEl.innerText = title;
  },

  // New Document
  createNewDocument(type = "quotation") {
    QuotationBuilder.init(QuotationBuilder.createNewDocState(type));
    this.switchView("builder");
    this.setBuilderType(type);
    this.showToast(`Started new ${type}`);
  },

  // Save Document
  saveCurrentDocument() {
    QuotationBuilder.syncFormToState();
    const doc = QuotationBuilder.currentDoc;

    // Auto-save client if company or name is present
    if (doc.client && (doc.client.name || doc.client.company)) {
      if (!doc.client.id) {
        const savedClient = StorageManager.saveClient(doc.client);
        doc.client.id = savedClient.id;
      }
    }

    const saved = StorageManager.saveDocument(doc);
    QuotationBuilder.currentDoc.id = saved.id;
    this.updateSidebarStats();
    this.showToast(`Saved ${doc.type === 'invoice' ? 'Invoice' : 'Quotation'} #${doc.docNumber}`);
  },

  // Duplicate Document
  duplicateCurrentDocument() {
    QuotationBuilder.syncFormToState();
    const clone = JSON.parse(JSON.stringify(QuotationBuilder.currentDoc));
    clone.id = null;
    const isInvoice = clone.type === "invoice";
    clone.docNumber = (isInvoice ? "INV-2026-" : "A0") + Math.floor(100 + Math.random() * 900);
    QuotationBuilder.init(clone);
    this.showToast(`Duplicated as new document #${clone.docNumber}`);
  },

  // Open Document from History
  loadDocument(id) {
    const doc = StorageManager.getDocumentById(id);
    if (!doc) return;
    QuotationBuilder.init(doc);
    this.switchView("builder");
    this.setBuilderType(doc.type);
    this.showToast(`Opened ${doc.type} #${doc.docNumber}`);
  },

  // Delete Document
  deleteDocument(id) {
    if (confirm("Are you sure you want to delete this document?")) {
      StorageManager.deleteDocument(id);
      this.renderDocumentsList();
      this.updateSidebarStats();
      this.showToast("Document deleted");
    }
  },

  // Create Quote/Invoice directly for a client from CRM
  createDocForClient(clientId, type = "quotation") {
    const client = StorageManager.getClientById(clientId);
    if (!client) return;

    const newDoc = QuotationBuilder.createNewDocState(type);
    newDoc.client = { ...client };
    QuotationBuilder.init(newDoc);
    this.switchView("builder");
    this.setBuilderType(type);
    this.showToast(`Creating ${type} for ${client.company || client.name}`);
  },

  // Render Documents History List
  renderDocumentsList(filterType = "all", searchTerm = "") {
    const docs = StorageManager.getDocuments();
    const filtered = docs.filter(d => {
      if (filterType !== "all" && d.type !== filterType) return false;
      if (!searchTerm) return true;
      const term = searchTerm.toLowerCase();
      return (
        (d.docNumber && d.docNumber.toLowerCase().includes(term)) ||
        (d.subject && d.subject.toLowerCase().includes(term)) ||
        (d.client?.company && d.client.company.toLowerCase().includes(term)) ||
        (d.client?.name && d.client.name.toLowerCase().includes(term))
      );
    });

    const tbody = document.getElementById("documents-table-body");
    if (!tbody) return;

    if (filtered.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="7" style="text-align:center; padding: 36px; color: var(--text-muted);">
            No documents found matching your criteria.
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = filtered.map(d => {
      const isInvoice = d.type === "invoice";
      return `
        <tr>
          <td>
            <span class="status-pill ${d.type}">
              ${isInvoice ? 'Invoice' : 'Quotation'}
            </span>
          </td>
          <td style="font-weight: 700; color: var(--brand-yellow);">${escapeHTML(d.docNumber)}</td>
          <td>
            <div style="font-weight: 600; color: var(--text-white);">${escapeHTML(d.client?.company || d.client?.name || '—')}</div>
            <div style="font-size: 11.5px; color: var(--text-secondary);">${escapeHTML(d.subject || '')}</div>
          </td>
          <td>${d.date ? DocumentRenderer.formatDate(d.date) : '—'}</td>
          <td>${d.validUntil || d.dueDate ? DocumentRenderer.formatDate(d.validUntil || d.dueDate) : '—'}</td>
          <td>
            <span style="font-size: 11px; font-weight: 700; color: ${d.status === 'Paid' ? '#10B981' : d.status === 'Accepted' ? '#818CF8' : '#F59E0B'};">
              ${escapeHTML(d.status || 'Active')}
            </span>
          </td>
          <td style="text-align: right;">
            <div style="display: inline-flex; gap: 6px;">
              <button class="btn btn-primary btn-sm" onclick="App.loadDocument('${d.id}')">
                Open & Edit
              </button>
              <button class="btn btn-secondary btn-sm" onclick="App.exportDocDirect('${d.id}')" title="Download PDF">
                PDF
              </button>
              <button class="btn btn-ghost btn-sm" onclick="App.shareDocWhatsApp('${d.id}')" title="Share on WhatsApp">
                WhatsApp
              </button>
              <button class="btn btn-danger btn-sm" onclick="App.deleteDocument('${d.id}')" title="Delete">
                Delete
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join("");
  },

  exportDocDirect(id) {
    const doc = StorageManager.getDocumentById(id);
    if (!doc) return;
    QuotationBuilder.init(doc);
    setTimeout(() => {
      PDFExport.downloadPDF(doc);
    }, 150);
  },

  shareDocWhatsApp(id) {
    const doc = StorageManager.getDocumentById(id);
    if (!doc) return;
    PDFExport.shareViaWhatsApp(doc, StorageManager.getCompany());
  },

  // Zoom Handling
  adjustZoom(delta) {
    this.setZoom(Math.max(50, Math.min(150, this.zoomLevel + delta)));
  },

  setZoom(level) {
    this.zoomLevel = level;
    const sheet = document.getElementById("rendered-a4-document");
    const zoomText = document.getElementById("zoom-level-text");
    if (sheet) {
      sheet.style.transform = `scale(${level / 100})`;
    }
    if (zoomText) {
      zoomText.innerText = `${level}%`;
    }
  },

  // Client Modal
  openEditClientModal(clientId = null) {
    const modal = document.getElementById("client-modal");
    if (!modal) return;

    if (clientId) {
      const c = StorageManager.getClientById(clientId);
      if (c) {
        setValue("modal-client-id", c.id);
        setValue("modal-client-company", c.company || "");
        setValue("modal-client-name", c.name || "");
        setValue("modal-client-email", c.email || "");
        setValue("modal-client-phone", c.phone || "");
        setValue("modal-client-address", c.address || "");
        setValue("modal-client-gstin", c.gstin || "");
      }
    } else {
      setValue("modal-client-id", "");
      setValue("modal-client-company", "");
      setValue("modal-client-name", "");
      setValue("modal-client-email", "");
      setValue("modal-client-phone", "");
      setValue("modal-client-address", "");
      setValue("modal-client-gstin", "");
    }

    modal.classList.add("active");
  },

  saveClientFromModal() {
    const clientData = {
      id: getValue("modal-client-id") || null,
      company: getValue("modal-client-company"),
      name: getValue("modal-client-name"),
      email: getValue("modal-client-email"),
      phone: getValue("modal-client-phone"),
      address: getValue("modal-client-address"),
      gstin: getValue("modal-client-gstin")
    };

    if (!clientData.name && !clientData.company) {
      alert("Please provide at least a Client Name or Company Name.");
      return;
    }

    const saved = StorageManager.saveClient(clientData);
    this.closeModal("client-modal");
    ClientManager.renderClientTable();
    ClientManager.populateClientDropdown(saved.id);

    // If currently in builder, update builder client
    if (this.currentView === "builder") {
      QuotationBuilder.currentDoc.client = { ...saved };
      setValue("client-company-input", saved.company || "");
      setValue("client-name-input", saved.name || "");
      setValue("client-address-input", saved.address || "");
      setValue("client-phone-input", saved.phone || "");
      setValue("client-email-input", saved.email || "");
      QuotationBuilder.updatePreview();
    }

    this.showToast(`Saved client: ${saved.company || saved.name}`);
  },

  deleteClient(id) {
    if (confirm("Are you sure you want to delete this client?")) {
      StorageManager.deleteClient(id);
      ClientManager.renderClientTable();
      ClientManager.populateClientDropdown();
      this.showToast("Client deleted");
    }
  },

  // Service Modal
  openEditServiceModal(serviceId = null) {
    const modal = document.getElementById("service-modal");
    if (!modal) return;

    if (serviceId) {
      const services = StorageManager.getServices();
      const s = services.find(x => x.id === serviceId);
      if (s) {
        setValue("modal-service-id", s.id);
        setValue("modal-service-name", s.name);
        setValue("modal-service-category", s.category || "General");
        setValue("modal-service-rate", s.defaultRate || "");
        setValue("modal-service-desc", s.description || "");
      }
    } else {
      setValue("modal-service-id", "");
      setValue("modal-service-name", "");
      setValue("modal-service-category", "Marketing");
      setValue("modal-service-rate", "");
      setValue("modal-service-desc", "");
    }

    modal.classList.add("active");
  },

  saveServiceFromModal() {
    const serviceData = {
      id: getValue("modal-service-id") || null,
      name: getValue("modal-service-name"),
      category: getValue("modal-service-category"),
      defaultRate: getValue("modal-service-rate"),
      description: getValue("modal-service-desc")
    };

    if (!serviceData.name) {
      alert("Please provide a service name.");
      return;
    }

    StorageManager.saveService(serviceData);
    this.closeModal("service-modal");
    ClientManager.renderServiceCatalog();
    QuotationBuilder.renderCatalogPills();
    this.showToast(`Saved service: ${serviceData.name}`);
  },

  deleteService(id) {
    if (confirm("Are you sure you want to delete this service?")) {
      StorageManager.deleteService(id);
      ClientManager.renderServiceCatalog();
      QuotationBuilder.renderCatalogPills();
      this.showToast("Service deleted");
    }
  },

  // Settings
  loadSettingsForm() {
    const company = StorageManager.getCompany();
    const settings = StorageManager.getSettings();

    setValue("set-company-name", company.name || "");
    setValue("set-company-legal", company.legalName || "");
    setValue("set-company-tagline", company.tagline || "");
    setValue("set-company-address", company.address || "");
    setValue("set-company-phones", company.phoneFormatted || "");
    setValue("set-company-email", company.email || "");
    setValue("set-company-website", company.website || "");

    setValue("set-bank-name", company.bankDetails?.bankName || "");
    setValue("set-bank-acname", company.bankDetails?.accountName || "");
    setValue("set-bank-acnum", company.bankDetails?.accountNumber || "");
    setValue("set-bank-ifsc", company.bankDetails?.ifscCode || "");
    setValue("set-bank-upi", company.bankDetails?.upiId || "");

    setValue("set-prefix-quo", settings.defaultQuotationPrefix || "A");
    setValue("set-prefix-inv", settings.defaultInvoicePrefix || "INV-2026-");
  },

  saveSettingsForm() {
    const company = {
      name: getValue("set-company-name"),
      legalName: getValue("set-company-legal"),
      tagline: getValue("set-company-tagline"),
      address: getValue("set-company-address"),
      fullAddress: getValue("set-company-address") + ", Odisha",
      phoneFormatted: getValue("set-company-phones"),
      allPhonesFormatted: getValue("set-company-phones") + ", +91 9938965598",
      email: getValue("set-company-email"),
      website: getValue("set-company-website"),
      bankDetails: {
        bankName: getValue("set-bank-name"),
        accountName: getValue("set-bank-acname"),
        accountNumber: getValue("set-bank-acnum"),
        ifscCode: getValue("set-bank-ifsc"),
        branch: "Bhubaneswar",
        upiId: getValue("set-bank-upi")
      }
    };

    const settings = {
      defaultQuotationPrefix: getValue("set-prefix-quo"),
      defaultInvoicePrefix: getValue("set-prefix-inv")
    };

    StorageManager.saveCompany(company);
    StorageManager.saveSettings(settings);
    QuotationBuilder.updatePreview();
    this.showToast("Company profile & settings updated successfully!");
  },

  closeModal(id) {
    document.getElementById(id)?.classList.remove("active");
  },

  // Toast
  showToast(message) {
    let container = document.querySelector(".toast-container");
    if (!container) {
      container = document.createElement("div");
      container.className = "toast-container";
      document.body.appendChild(container);
    }

    const toast = document.createElement("div");
    toast.className = "toast";
    toast.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
      <span>${escapeHTML(message)}</span>
    `;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateX(100%)";
      toast.style.transition = "all 0.25s ease";
      setTimeout(() => toast.remove(), 250);
    }, 3000);
  },

  updateSidebarStats() {
    const docs = StorageManager.getDocuments();
    const clients = StorageManager.getClients();
    
    const quoCount = docs.filter(d => d.type === "quotation").length;
    const invCount = docs.filter(d => d.type === "invoice").length;

    const countAllDocs = document.getElementById("badge-count-all-docs");
    const countClients = document.getElementById("badge-count-clients");

    if (countAllDocs) countAllDocs.innerText = docs.length;
    if (countClients) countClients.innerText = clients.length;
  }
};

// Global Boot
window.addEventListener("DOMContentLoaded", () => {
  App.init();
});
