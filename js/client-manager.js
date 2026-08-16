/**
 * Odraverse BD Suite - Client & Service Manager
 */

const ClientManager = {
  renderClientTable(searchTerm = "") {
    const clients = StorageManager.getClients();
    const filtered = clients.filter(c => {
      if (!searchTerm) return true;
      const term = searchTerm.toLowerCase();
      return (
        (c.name && c.name.toLowerCase().includes(term)) ||
        (c.company && c.company.toLowerCase().includes(term)) ||
        (c.email && c.email.toLowerCase().includes(term)) ||
        (c.phone && c.phone.includes(term))
      );
    });

    const tbody = document.getElementById("clients-table-body");
    if (!tbody) return;

    if (filtered.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="6" style="text-align:center; padding: 32px; color: var(--text-muted);">
            No clients found. Click "Add New Client" to create one.
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = filtered.map(c => `
      <tr>
        <td>
          <div style="font-weight: 700; color: var(--text-white);">${escapeHTML(c.company || "—")}</div>
          <div style="font-size: 12px; color: var(--text-secondary);">${escapeHTML(c.name)}</div>
        </td>
        <td>${escapeHTML(c.email || "—")}</td>
        <td>${escapeHTML(c.phone || "—")}</td>
        <td style="max-width: 200px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
          ${escapeHTML(c.address || "—")}
        </td>
        <td>${escapeHTML(c.gstin || "—")}</td>
        <td style="text-align: right;">
          <div style="display: inline-flex; gap: 6px;">
            <button class="btn btn-secondary btn-sm" onclick="App.createDocForClient('${c.id}', 'quotation')" title="Create Quotation">
              + Quote
            </button>
            <button class="btn btn-secondary btn-sm" onclick="App.createDocForClient('${c.id}', 'invoice')" title="Create Invoice">
              + Invoice
            </button>
            <button class="btn btn-ghost btn-sm" onclick="App.openEditClientModal('${c.id}')" title="Edit">
              Edit
            </button>
            <button class="btn btn-danger btn-sm" onclick="App.deleteClient('${c.id}')" title="Delete">
              Delete
            </button>
          </div>
        </td>
      </tr>
    `).join("");
  },

  populateClientDropdown(selectedClientId = "") {
    const clients = StorageManager.getClients();
    const select = document.getElementById("builder-client-select");
    if (!select) return;

    let html = `<option value="">-- Choose an Existing Client or Enter Details Below --</option>`;
    clients.forEach(c => {
      const selected = c.id === selectedClientId ? "selected" : "";
      const label = c.company ? `${c.company} (${c.name})` : c.name;
      html += `<option value="${c.id}" ${selected}>${escapeHTML(label)}</option>`;
    });
    html += `<option value="new">+ [Create New Client]</option>`;

    select.innerHTML = html;
  },

  renderServiceCatalog(searchTerm = "") {
    const services = StorageManager.getServices();
    const filtered = services.filter(s => {
      if (!searchTerm) return true;
      const term = searchTerm.toLowerCase();
      return (
        (s.name && s.name.toLowerCase().includes(term)) ||
        (s.category && s.category.toLowerCase().includes(term)) ||
        (s.description && s.description.toLowerCase().includes(term))
      );
    });

    const tbody = document.getElementById("services-table-body");
    if (!tbody) return;

    if (filtered.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="5" style="text-align:center; padding: 32px; color: var(--text-muted);">
            No services found. Click "Add New Service" to create one.
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = filtered.map(s => `
      <tr>
        <td>
          <div style="font-weight: 700; color: var(--text-white);">${escapeHTML(s.name)}</div>
          <div style="font-size: 12px; color: var(--text-secondary);">${escapeHTML(s.description || "")}</div>
        </td>
        <td>
          <span style="background: var(--bg-main); border: 1px solid var(--border-color); padding: 3px 8px; border-radius: 6px; font-size: 11px; color: var(--brand-yellow);">
            ${escapeHTML(s.category || "General")}
          </span>
        </td>
        <td style="font-weight: 700; color: var(--brand-yellow);">${escapeHTML(s.defaultRate || "—")}</td>
        <td style="text-align: right;">
          <div style="display: inline-flex; gap: 6px;">
            <button class="btn btn-ghost btn-sm" onclick="App.openEditServiceModal('${s.id}')">Edit</button>
            <button class="btn btn-danger btn-sm" onclick="App.deleteService('${s.id}')">Delete</button>
          </div>
        </td>
      </tr>
    `).join("");
  }
};
