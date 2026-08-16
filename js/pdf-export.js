/**
 * Odraverse BD Suite - PDF Export & Sharing Engine
 */

const PDFExport = {
  // Direct High-Resolution PDF Download using html2pdf
  downloadPDF(doc) {
    const element = document.getElementById("rendered-a4-document");
    if (!element) {
      alert("Error: Document preview not ready to export.");
      return;
    }

    const filename = `${doc.type === 'invoice' ? 'Invoice' : 'Quotation'}_${doc.docNumber || 'ODR'}_${(doc.client?.company || doc.client?.name || 'Odraverse').replace(/[^a-zA-Z0-9]/g, '_')}.pdf`;

    // Visual feedback
    App.showToast(`Generating high-quality PDF...`);

    const opt = {
      margin: 0,
      filename: filename,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: {
        scale: 2.5,
        useCORS: true,
        letterRendering: true,
        scrollY: 0,
        scrollX: 0
      },
      jsPDF: {
        unit: 'mm',
        format: 'a4',
        orientation: 'portrait'
      }
    };

    // If html2pdf library is available on window
    if (typeof html2pdf !== "undefined") {
      html2pdf().set(opt).from(element).save().then(() => {
        App.showToast(`PDF downloaded: ${filename}`);
      }).catch(err => {
        console.error("PDF generation failed, falling back to print", err);
        window.print();
      });
    } else {
      // Fallback
      window.print();
    }
  },

  // Direct Print
  printDoc() {
    window.print();
  },

  // WhatsApp Share Message Helper
  shareViaWhatsApp(doc, company = DEFAULT_COMPANY) {
    const isInvoice = doc.type === 'invoice';
    const typeLabel = isInvoice ? 'Tax Invoice' : 'Sales Quotation';
    const clientName = doc.client?.name || 'Valued Client';
    const companyName = doc.client?.company ? ` (${doc.client.company})` : '';

    let itemsSummary = '';
    (doc.items || []).forEach((it, i) => {
      itemsSummary += `\n${i + 1}. *${it.description}* - ${it.price}`;
    });

    let msg = `*Odraverse | ${typeLabel}*\n\n`;
    msg += `Dear ${clientName}${companyName},\n`;
    msg += `Greetings from *Odraverse*!\n\n`;
    msg += `Please find the details for *${typeLabel} #${doc.docNumber}*:\n`;
    if (doc.subject) msg += `📌 *Project / Subject:* ${doc.subject}\n`;
    msg += `📅 *Date:* ${DocumentRenderer.formatDate(doc.date)}\n`;
    msg += `⏳ *${isInvoice ? 'Due Date' : 'Valid Until'}:* ${DocumentRenderer.formatDate(isInvoice ? (doc.dueDate || doc.validUntil) : doc.validUntil)}\n\n`;
    msg += `*Itemized Details:*${itemsSummary}\n\n`;
    
    if (isInvoice && doc.totalAmount) {
      msg += `💰 *Total Amount:* ₹${doc.totalAmount}\n`;
      if (doc.balanceDue && doc.balanceDue !== '0') {
        msg += `⚠️ *Balance Due:* ₹${doc.balanceDue}\n`;
      }
    }

    msg += `\nFeel free to reach out to us if you have any questions.\n`;
    msg += `📞 +91 9114350201 | ✉️ ${company.email || 'hello@odraverse.com'}\n`;
    msg += `🌐 ${company.website || 'www.odraverse.com'}`;

    const encoded = encodeURIComponent(msg);
    const phone = (doc.client?.phone || "").replace(/[^0-9]/g, "");
    
    const whatsappUrl = phone 
      ? `https://wa.me/${phone.length === 10 ? '91' + phone : phone}?text=${encoded}`
      : `https://wa.me/?text=${encoded}`;

    window.open(whatsappUrl, '_blank');
  },

  // Copy text summary
  copySummary(doc) {
    const isInvoice = doc.type === 'invoice';
    const typeLabel = isInvoice ? 'Tax Invoice' : 'Sales Quotation';
    let summary = `Odraverse ${typeLabel} #${doc.docNumber}\n`;
    summary += `Client: ${doc.client?.company || doc.client?.name || 'Client'}\n`;
    summary += `Subject: ${doc.subject || 'Services'}\n`;
    summary += `Date: ${doc.date}\n`;
    (doc.items || []).forEach((it, i) => {
      summary += `${i + 1}. ${it.description} - ${it.price}\n`;
    });
    navigator.clipboard.writeText(summary).then(() => {
      App.showToast("Summary copied to clipboard!");
    });
  }
};
