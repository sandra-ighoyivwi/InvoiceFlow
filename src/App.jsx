import { useEffect, useRef, useState } from "react";
import {
  calculateTotals,
  createInitialInvoice,
  createItem,
  formatCurrency,
  formatDate,
  STORAGE_KEY,
} from "./invoice.js";
import "./App.css";

function Field({ id, label, children, className = "" }) {
  return (
    <div className={`field ${className}`}>
      <label htmlFor={id}>{label}</label>
      {children}
    </div>
  );
}

function InvoiceForm({
  invoice,
  onInvoiceChange,
  onItemChange,
  onAddItem,
  onRemoveItem,
  onSubmitInvoice,
  itemError,
}) {
  const updateParty = (party, field, value) => {
    onInvoiceChange({
      ...invoice,
      [party]: { ...invoice[party], [field]: value },
    });
  };

  return (
    <form className="editor-form" id="invoice-form" onSubmit={onSubmitInvoice}>
      <section className="form-section">
        <div className="section-heading">
          <span className="section-number">01</span>
          <div>
            <h2>Your business</h2>
            <p>These details appear at the top of your invoice.</p>
          </div>
        </div>
        <div className="field-grid">
          <Field id="business-name" label="Business name">
            <input
              id="business-name"
              name="businessName"
              autoComplete="organization"
              placeholder="e.g. Studio North"
              value={invoice.business.name}
              onChange={(event) =>
                updateParty("business", "name", event.target.value)
              }
              required
            />
          </Field>
          <Field id="business-email" label="Email address">
            <input
              id="business-email"
              name="businessEmail"
              type="email"
              autoComplete="email"
              placeholder="hello@example.com"
              value={invoice.business.email}
              onChange={(event) =>
                updateParty("business", "email", event.target.value)
              }
              required
            />
          </Field>
          <Field id="business-phone" label="Phone number">
            <input
              id="business-phone"
              name="businessPhone"
              type="tel"
              autoComplete="tel"
              placeholder="+234 800 000 0000"
              value={invoice.business.phone}
              onChange={(event) =>
                updateParty("business", "phone", event.target.value)
              }
            />
          </Field>
          <Field
            id="business-address"
            label="Business address"
            className="field-wide"
          >
            <textarea
              id="business-address"
              name="businessAddress"
              autoComplete="street-address"
              placeholder="Street, city, country"
              rows="2"
              value={invoice.business.address}
              onChange={(event) =>
                updateParty("business", "address", event.target.value)
              }
            />
          </Field>
        </div>
      </section>

      <section className="form-section">
        <div className="section-heading">
          <span className="section-number">02</span>
          <div>
            <h2>Bill to</h2>
            <p>Who is this invoice for?</p>
          </div>
        </div>
        <div className="field-grid">
          <Field id="client-name" label="Client name">
            <input
              id="client-name"
              name="clientName"
              autoComplete="name"
              placeholder="e.g. Acme Company"
              value={invoice.client.name}
              onChange={(event) =>
                updateParty("client", "name", event.target.value)
              }
              required
            />
          </Field>
          <Field id="client-email" label="Email address">
            <input
              id="client-email"
              name="clientEmail"
              type="email"
              autoComplete="email"
              placeholder="accounts@example.com"
              value={invoice.client.email}
              onChange={(event) =>
                updateParty("client", "email", event.target.value)
              }
              required
            />
          </Field>
          <Field
            id="client-address"
            label="Client address"
            className="field-wide"
          >
            <textarea
              id="client-address"
              name="clientAddress"
              autoComplete="street-address"
              placeholder="Street, city, country"
              rows="2"
              value={invoice.client.address}
              onChange={(event) =>
                updateParty("client", "address", event.target.value)
              }
            />
          </Field>
        </div>
      </section>

      <section className="form-section">
        <div className="section-heading">
          <span className="section-number">03</span>
          <div>
            <h2>Invoice details</h2>
            <p>Set the invoice number, dates and currency.</p>
          </div>
        </div>
        <div className="field-grid">
          <Field id="invoice-number" label="Invoice number">
            <input
              id="invoice-number"
              name="invoiceNumber"
              value={invoice.number}
              onChange={(event) =>
                onInvoiceChange({ ...invoice, number: event.target.value })
              }
              required
            />
          </Field>
          <Field id="currency" label="Currency">
            <select
              id="currency"
              name="currency"
              value={invoice.currency}
              onChange={(event) =>
                onInvoiceChange({ ...invoice, currency: event.target.value })
              }
            >
              <option value="NGN">NGN — Nigerian naira</option>
              <option value="USD">USD — US dollar</option>
              <option value="GBP">GBP — British pound</option>
              <option value="EUR">EUR — Euro</option>
            </select>
          </Field>
          <Field id="issue-date" label="Issue date">
            <input
              id="issue-date"
              name="issueDate"
              type="date"
              value={invoice.issueDate}
              onChange={(event) =>
                onInvoiceChange({ ...invoice, issueDate: event.target.value })
              }
              required
            />
          </Field>
          <Field id="due-date" label="Payment due">
            <input
              id="due-date"
              name="dueDate"
              type="date"
              min={invoice.issueDate || undefined}
              value={invoice.dueDate}
              onChange={(event) =>
                onInvoiceChange({ ...invoice, dueDate: event.target.value })
              }
              required
            />
          </Field>
        </div>
      </section>

      <section className="form-section">
        <div className="section-heading items-heading">
          <span className="section-number">04</span>
          <div>
            <h2>Line items</h2>
            <p>Add the products or services you are invoicing for.</p>
          </div>
        </div>
        <div className="item-list">
          {invoice.items.map((item, index) => (
            <div className="item-editor" key={item.id}>
              <div className="item-editor-top">
                <span className="item-index">
                  Item {String(index + 1).padStart(2, "0")}
                </span>
                <button
                  type="button"
                  className="text-button remove-item"
                  onClick={() => onRemoveItem(item.id)}
                  aria-label={`Remove item ${index + 1}`}
                >
                  Remove
                </button>
              </div>
              <Field id={`item-description-${item.id}`} label="Description">
                <input
                  id={`item-description-${item.id}`}
                  name={`itemDescription${index + 1}`}
                  placeholder="e.g. Brand identity design"
                  value={item.description}
                  onChange={(event) =>
                    onItemChange(item.id, "description", event.target.value)
                  }
                  required
                />
              </Field>
              <div className="field-grid item-numbers">
                <Field id={`item-quantity-${item.id}`} label="Quantity">
                  <input
                    id={`item-quantity-${item.id}`}
                    name={`itemQuantity${index + 1}`}
                    type="number"
                    min="0.01"
                    step="any"
                    value={item.quantity}
                    onChange={(event) =>
                      onItemChange(item.id, "quantity", event.target.value)
                    }
                    required
                  />
                </Field>
                <Field id={`item-price-${item.id}`} label="Unit price">
                  <input
                    id={`item-price-${item.id}`}
                    name={`itemPrice${index + 1}`}
                    type="number"
                    min="0"
                    step="any"
                    value={item.unitPrice}
                    onChange={(event) =>
                      onItemChange(item.id, "unitPrice", event.target.value)
                    }
                    required
                  />
                </Field>
              </div>
            </div>
          ))}
        </div>
        {itemError && (
          <p className="validation-message" role="alert">
            {itemError}
          </p>
        )}
        <button
          type="button"
          className="secondary-button add-item"
          onClick={onAddItem}
        >
          <span aria-hidden="true">+</span> Add line item
        </button>
      </section>

      <section className="form-section">
        <div className="section-heading">
          <span className="section-number">05</span>
          <div>
            <h2>Adjustments</h2>
            <p>Optional percentage discount and tax.</p>
          </div>
        </div>
        <div className="field-grid">
          <Field id="discount" label="Discount (%)">
            <input
              id="discount"
              name="discount"
              type="number"
              min="0"
              max="100"
              step="0.01"
              value={invoice.discount}
              onChange={(event) =>
                onInvoiceChange({ ...invoice, discount: event.target.value })
              }
            />
          </Field>
          <Field id="tax-rate" label="Tax rate (%)">
            <input
              id="tax-rate"
              name="taxRate"
              type="number"
              min="0"
              max="100"
              step="0.01"
              value={invoice.taxRate}
              onChange={(event) =>
                onInvoiceChange({ ...invoice, taxRate: event.target.value })
              }
            />
          </Field>
        </div>
      </section>

      <section className="form-section last-form-section">
        <div className="section-heading">
          <span className="section-number">06</span>
          <div>
            <h2>Payment &amp; notes</h2>
            <p>Share how to pay and any extra details.</p>
          </div>
        </div>
        <div className="field-grid">
          <Field
            id="payment-instructions"
            label="Payment instructions"
            className="field-wide"
          >
            <textarea
              id="payment-instructions"
              name="paymentInstructions"
              placeholder="Bank name, account name, account number or payment terms"
              rows="3"
              value={invoice.paymentInstructions}
              onChange={(event) =>
                onInvoiceChange({
                  ...invoice,
                  paymentInstructions: event.target.value,
                })
              }
            />
          </Field>
          <Field id="notes" label="Additional notes" className="field-wide">
            <textarea
              id="notes"
              name="notes"
              placeholder="A thank-you, project reference or other note"
              rows="3"
              value={invoice.notes}
              onChange={(event) =>
                onInvoiceChange({ ...invoice, notes: event.target.value })
              }
            />
          </Field>
        </div>
      </section>
    </form>
  );
}

function InvoicePreview({ invoice, totals, previewRef, isSticky }) {
  const currency = invoice.currency;

  return (
    <section
      className={isSticky ? "preview-panel is-sticky" : "preview-panel"}
      id="invoice-preview"
      ref={previewRef}
      aria-label="Live invoice preview"
    >
      <div className="preview-heading no-print">
        <div>
          <span className="eyebrow">LIVE PREVIEW</span>
          <h2>Your invoice</h2>
        </div>
        <span className="draft-badge">
          <span aria-hidden="true" />
          Draft
        </span>
      </div>

      <article className="invoice-sheet">
        <header className="invoice-document-header">
          <div className="document-brand">
            <div className="document-mark" aria-hidden="true">
              IF
            </div>
            <div>
              <p className="document-business-name">
                {invoice.business.name || "Your business name"}
              </p>
              {invoice.business.email && <p>{invoice.business.email}</p>}
              {invoice.business.phone && <p>{invoice.business.phone}</p>}
              {invoice.business.address && (
                <p className="preserve-lines">{invoice.business.address}</p>
              )}
            </div>
          </div>
          <div className="document-title">
            <p className="document-kicker">INVOICE</p>
            <p className="document-number">{invoice.number}</p>
          </div>
        </header>

        <div className="document-rule" />

        <div className="document-parties">
          <div>
            <p className="document-label">BILLED TO</p>
            <p className="party-name">{invoice.client.name || "Client name"}</p>
            {invoice.client.email && <p>{invoice.client.email}</p>}
            {invoice.client.address && (
              <p className="preserve-lines">{invoice.client.address}</p>
            )}
          </div>
          <div className="document-meta">
            <div>
              <span className="document-label">ISSUED</span>
              <span>{formatDate(invoice.issueDate) || "—"}</span>
            </div>
            <div>
              <span className="document-label">DUE DATE</span>
              <span>{formatDate(invoice.dueDate) || "—"}</span>
            </div>
          </div>
        </div>

        <div className="document-table-wrap">
          <table className="document-table">
            <thead>
              <tr>
                <th scope="col">DESCRIPTION</th>
                <th scope="col" className="align-right">
                  QTY
                </th>
                <th scope="col" className="align-right">
                  RATE
                </th>
                <th scope="col" className="align-right">
                  AMOUNT
                </th>
              </tr>
            </thead>
            <tbody>
              {invoice.items.map((item, index) => (
                <tr key={item.id}>
                  <td>{item.description || `Item ${index + 1}`}</td>
                  <td className="align-right">{item.quantity || "—"}</td>
                  <td className="align-right">
                    {formatCurrency(item.unitPrice, currency)}
                  </td>
                  <td className="align-right amount-cell">
                    {formatCurrency(totals.lineAmounts[index], currency)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="document-bottom">
          <div className="document-payment">
            {invoice.paymentInstructions && (
              <div>
                <p className="document-label">PAYMENT DETAILS</p>
                <p className="preserve-lines">{invoice.paymentInstructions}</p>
              </div>
            )}
            {invoice.notes && (
              <div>
                <p className="document-label">NOTE</p>
                <p className="preserve-lines">{invoice.notes}</p>
              </div>
            )}
            {!invoice.paymentInstructions && !invoice.notes && (
              <p className="payment-placeholder">
                Payment instructions and notes will appear here.
              </p>
            )}
          </div>
          <div className="totals">
            <div className="total-row">
              <span>Subtotal</span>
              <span>{formatCurrency(totals.subtotal, currency)}</span>
            </div>
            {totals.discount > 0 && (
              <div className="total-row">
                <span>Discount ({Number(invoice.discount) || 0}%)</span>
                <span>−{formatCurrency(totals.discount, currency)}</span>
              </div>
            )}
            {totals.tax > 0 && (
              <div className="total-row">
                <span>Tax ({Number(invoice.taxRate) || 0}%)</span>
                <span>{formatCurrency(totals.tax, currency)}</span>
              </div>
            )}
            <div className="total-row grand-total">
              <span>Total due</span>
              <span>{formatCurrency(totals.total, currency)}</span>
            </div>
            <p className="currency-note">{currency}</p>
          </div>
        </div>

        <footer className="document-footer">
          <span>Thank you for your business.</span>
          <span>{invoice.number}</span>
        </footer>
      </article>
      <p className="preview-hint no-print">
        Your invoice is saved automatically on this device. Print or save it as
        a PDF when you&apos;re ready.
      </p>
    </section>
  );
}

function App() {
  const previewRef = useRef(null);
  const [stickyPreview, setStickyPreview] = useState(false);
  const [invoice, setInvoice] = useState(() => {
    try {
      const savedInvoice = window.localStorage.getItem(STORAGE_KEY);
      return savedInvoice
        ? { ...createInitialInvoice(), ...JSON.parse(savedInvoice) }
        : createInitialInvoice();
    } catch {
      return createInitialInvoice();
    }
  });
  const [itemError, setItemError] = useState("");
  const [saveMessage, setSaveMessage] = useState(
    "Changes save automatically on this device",
  );

  useEffect(() => {
    const preview = previewRef.current;
    if (!preview) return undefined;

    let frame = 0;
    const measureStickySpace = () => {
      frame = 0;
      const viewport = document.documentElement;
      const stickyOffset = 84;
      const bottomClearance = 8;
      const fitsViewport =
        window.matchMedia("(min-width: 1121px)").matches &&
        preview.getBoundingClientRect().height <=
          viewport.clientHeight - stickyOffset - bottomClearance;

      setStickyPreview((current) =>
        current === fitsViewport ? current : fitsViewport,
      );
    };
    const scheduleMeasure = () => {
      if (frame) window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(measureStickySpace);
    };
    const observer =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(scheduleMeasure);

    observer?.observe(preview);
    window.addEventListener("resize", scheduleMeasure);
    scheduleMeasure();

    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", scheduleMeasure);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  const updateInvoice = (nextInvoice) => {
    setInvoice(nextInvoice);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextInvoice));
      setSaveMessage("Changes are saved on this device");
    } catch {
      setSaveMessage("Could not save changes in this browser");
    }
    if (itemError) setItemError("");
  };

  const updateItem = (itemId, field, value) => {
    updateInvoice({
      ...invoice,
      items: invoice.items.map((item) =>
        item.id === itemId ? { ...item, [field]: value } : item,
      ),
    });
  };

  const addItem = () => {
    setItemError("");
    updateInvoice({ ...invoice, items: [...invoice.items, createItem()] });
  };

  const removeItem = (itemId) => {
    updateInvoice({
      ...invoice,
      items: invoice.items.filter((item) => item.id !== itemId),
    });
  };

  const resetInvoice = () => {
    if (
      window.confirm(
        "Reset this invoice? Your current details will be cleared.",
      )
    ) {
      updateInvoice(createInitialInvoice());
    }
  };

  const handleItemValidation = (event) => {
    event.preventDefault();
    if (invoice.items.length === 0) {
      setItemError("Add at least one line item before printing.");
      return;
    }
    if (invoice.items.some((item) => !item.description.trim())) {
      setItemError("Add a description for each line item before printing.");
      return;
    }
    setItemError("");
    window.print();
  };

  const totals = calculateTotals(invoice);

  return (
    <div className="app-shell">
      <header className="topbar no-print">
        <a className="brand" href={import.meta.env.BASE_URL} aria-label="InvoiceFlow home">
          <span className="brand-mark" aria-hidden="true">
            IF
          </span>
          <span className="brand-copy">
            <span className="brand-name">invoiceflow</span>
            <span className="brand-caption">INVOICE STUDIO</span>
          </span>
        </a>
        <div className="topbar-actions">
          <span className="save-status" role="status" aria-live="polite">
            <span className="save-dot" aria-hidden="true" />
            {saveMessage}
          </span>
          <button type="button" className="reset-button" onClick={resetInvoice}>
            Reset invoice
          </button>
          <button
            type="submit"
            form="invoice-form"
            className="primary-button print-button"
          >
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="M5.5 7V2.75h9V7m-9 7H4a1.5 1.5 0 0 1-1.5-1.5v-4A1.5 1.5 0 0 1 4 7h12a1.5 1.5 0 0 1 1.5 1.5v4A1.5 1.5 0 0 1 16 14h-1.5m-9 0v3.25h9V14m-9 0h9" />
              <path d="M14.75 9.75h.5" />
            </svg>
            Print / Save PDF
          </button>
        </div>
      </header>

      <main className="workspace">
        <section className="editor-panel" aria-label="Invoice editor">
          <div className="editor-intro no-print">
            <span className="eyebrow">YOUR WORK, BEAUTIFULLY BILLED</span>
            <h1>Create an invoice</h1>
            <p>Fill in the details below. Your invoice updates as you go.</p>
            <button
              type="button"
              className="secondary-button view-invoice-button"
              onClick={() =>
                previewRef.current?.scrollIntoView({
                  behavior: "smooth",
                  block: "start",
                })
              }
            >
              View invoice
            </button>
          </div>
          <div className="form-card no-print">
            <InvoiceForm
              invoice={invoice}
              onInvoiceChange={updateInvoice}
              onItemChange={updateItem}
              onAddItem={addItem}
              onRemoveItem={removeItem}
              onSubmitInvoice={handleItemValidation}
              itemError={itemError}
            />
          </div>
        </section>
        <InvoicePreview
          invoice={invoice}
          totals={totals}
          previewRef={previewRef}
          isSticky={stickyPreview}
        />
      </main>
      <footer className="app-footer no-print">
        <span>InvoiceFlow</span>
        <span>Simple invoicing for independent work.</span>
      </footer>
    </div>
  );
}

export default App;
