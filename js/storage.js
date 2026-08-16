/**
 * Odraverse BD Suite - Storage Manager
 * Handles local persistence with export/import functionality
 */

const STORAGE_KEYS = {
  DOCUMENTS: "odraverse_documents_v1",
  CLIENTS: "odraverse_clients_v1",
  SERVICES: "odraverse_services_v1",
  COMPANY: "odraverse_company_v1",
  SETTINGS: "odraverse_settings_v1"
};

const StorageManager = {
  // Initialize storage with defaults if empty
  init() {
    if (!localStorage.getItem(STORAGE_KEYS.CLIENTS)) {
      this.saveClients(INITIAL_CLIENTS);
    }
    if (!localStorage.getItem(STORAGE_KEYS.SERVICES)) {
      this.saveServices(SERVICE_CATALOG);
    }
    if (!localStorage.getItem(STORAGE_KEYS.DOCUMENTS)) {
      this.saveDocuments(INITIAL_DOCUMENTS);
    }
    if (!localStorage.getItem(STORAGE_KEYS.COMPANY)) {
      this.saveCompany(DEFAULT_COMPANY);
    }
    if (!localStorage.getItem(STORAGE_KEYS.SETTINGS)) {
      this.saveSettings({
        defaultQuotationPrefix: "A",
        defaultInvoicePrefix: "INV-2026-",
        currencySymbol: "₹",
        currencyCode: "INR",
        defaultGstRate: 18,
        enableSignatures: true,
        showQrCodeOnInvoice: true
      });
    }
  },

  // Company Profile
  getCompany() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.COMPANY);
      return data ? JSON.parse(data) : DEFAULT_COMPANY;
    } catch (e) {
      console.error("Error reading company data", e);
      return DEFAULT_COMPANY;
    }
  },

  saveCompany(company) {
    localStorage.setItem(STORAGE_KEYS.COMPANY, JSON.stringify(company));
    return company;
  },

  // Settings
  getSettings() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      return data ? JSON.parse(data) : {};
    } catch (e) {
      console.error("Error reading settings", e);
      return {};
    }
  },

  saveSettings(settings) {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    return settings;
  },

  // Clients
  getClients() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.CLIENTS);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error("Error reading clients", e);
      return [];
    }
  },

  saveClients(clients) {
    localStorage.setItem(STORAGE_KEYS.CLIENTS, JSON.stringify(clients));
    return clients;
  },

  getClientById(id) {
    const clients = this.getClients();
    return clients.find(c => c.id === id) || null;
  },

  saveClient(client) {
    const clients = this.getClients();
    if (!client.id) {
      client.id = "client-" + Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
      client.createdAt = new Date().toISOString();
      clients.unshift(client);
    } else {
      const index = clients.findIndex(c => c.id === client.id);
      if (index >= 0) {
        client.updatedAt = new Date().toISOString();
        clients[index] = { ...clients[index], ...client };
      } else {
        clients.unshift(client);
      }
    }
    this.saveClients(clients);
    return client;
  },

  deleteClient(id) {
    let clients = this.getClients();
    clients = clients.filter(c => c.id !== id);
    this.saveClients(clients);
    return true;
  },

  // Services
  getServices() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SERVICES);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error("Error reading services", e);
      return [];
    }
  },

  saveServices(services) {
    localStorage.setItem(STORAGE_KEYS.SERVICES, JSON.stringify(services));
    return services;
  },

  saveService(service) {
    const services = this.getServices();
    if (!service.id) {
      service.id = "srv-" + Date.now().toString(36);
      services.push(service);
    } else {
      const idx = services.findIndex(s => s.id === service.id);
      if (idx >= 0) {
        services[idx] = { ...services[idx], ...service };
      } else {
        services.push(service);
      }
    }
    this.saveServices(services);
    return service;
  },

  deleteService(id) {
    let services = this.getServices();
    services = services.filter(s => s.id !== id);
    this.saveServices(services);
    return true;
  },

  // Documents (Quotations & Invoices)
  getDocuments() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.DOCUMENTS);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error("Error reading documents", e);
      return [];
    }
  },

  saveDocuments(docs) {
    localStorage.setItem(STORAGE_KEYS.DOCUMENTS, JSON.stringify(docs));
    return docs;
  },

  getDocumentById(id) {
    const docs = this.getDocuments();
    return docs.find(d => d.id === id) || null;
  },

  saveDocument(doc) {
    const docs = this.getDocuments();
    if (!doc.id) {
      doc.id = "doc-" + (doc.type === "invoice" ? "inv-" : "quo-") + Date.now().toString(36);
      doc.createdAt = new Date().toISOString();
      doc.updatedAt = new Date().toISOString();
      docs.unshift(doc);
    } else {
      const idx = docs.findIndex(d => d.id === doc.id);
      doc.updatedAt = new Date().toISOString();
      if (idx >= 0) {
        docs[idx] = { ...docs[idx], ...doc };
      } else {
        docs.unshift(doc);
      }
    }
    this.saveDocuments(docs);
    return doc;
  },

  deleteDocument(id) {
    let docs = this.getDocuments();
    docs = docs.filter(d => d.id !== id);
    this.saveDocuments(docs);
    return true;
  },

  // Export full suite data backup
  exportBackup() {
    const backup = {
      version: 1,
      exportedAt: new Date().toISOString(),
      company: this.getCompany(),
      settings: this.getSettings(),
      clients: this.getClients(),
      services: this.getServices(),
      documents: this.getDocuments()
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `odraverse-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  },

  // Import full suite data
  importBackup(jsonString) {
    try {
      const data = JSON.parse(jsonString);
      if (data.company) this.saveCompany(data.company);
      if (data.settings) this.saveSettings(data.settings);
      if (data.clients) this.saveClients(data.clients);
      if (data.services) this.saveServices(data.services);
      if (data.documents) this.saveDocuments(data.documents);
      return { success: true, count: (data.documents || []).length };
    } catch (e) {
      console.error("Failed to parse backup JSON", e);
      return { success: false, error: e.message };
    }
  }
};
