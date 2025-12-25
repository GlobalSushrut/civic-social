import { Injectable } from '@nestjs/common';
import Stripe from 'stripe';
import * as PDFDocument from 'pdfkit';
import { createWriteStream } from 'fs';

/**
 * Billing Service
 * Handles invoices, payment methods, and billing operations
 */

export interface Invoice {
  id: string;
  subscriptionId: string;
  customerId: string;
  amount: number;
  currency: string;
  status: 'draft' | 'open' | 'paid' | 'void' | 'uncollectible';
  dueDate: Date;
  paidAt?: Date;
  invoiceNumber: string;
  invoicePdf?: string;
  lineItems: InvoiceLineItem[];
  createdAt: Date;
}

export interface InvoiceLineItem {
  description: string;
  quantity: number;
  unitPrice: number;
  amount: number;
}

export interface PaymentMethod {
  id: string;
  type: 'card' | 'bank_account';
  card?: {
    brand: string;
    last4: string;
    expMonth: number;
    expYear: number;
  };
  isDefault: boolean;
}

@Injectable()
export class BillingService {
  private stripe: Stripe;

  constructor() {
    this.stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
      apiVersion: '2023-10-16',
    });
  }

  /**
   * Add payment method
   */
  async addPaymentMethod(data: {
    customerId: string;
    paymentMethodId: string;
    setAsDefault?: boolean;
  }): Promise<PaymentMethod> {
    // Attach payment method to customer
    await this.stripe.paymentMethods.attach(data.paymentMethodId, {
      customer: data.customerId,
    });

    // Set as default if requested
    if (data.setAsDefault) {
      await this.stripe.customers.update(data.customerId, {
        invoice_settings: {
          default_payment_method: data.paymentMethodId,
        },
      });
    }

    const paymentMethod = await this.stripe.paymentMethods.retrieve(
      data.paymentMethodId,
    );

    return {
      id: paymentMethod.id,
      type: paymentMethod.type as 'card',
      card: paymentMethod.card
        ? {
            brand: paymentMethod.card.brand,
            last4: paymentMethod.card.last4,
            expMonth: paymentMethod.card.exp_month,
            expYear: paymentMethod.card.exp_year,
          }
        : undefined,
      isDefault: data.setAsDefault || false,
    };
  }

  /**
   * Remove payment method
   */
  async removePaymentMethod(paymentMethodId: string): Promise<void> {
    await this.stripe.paymentMethods.detach(paymentMethodId);
  }

  /**
   * List payment methods
   */
  async listPaymentMethods(customerId: string): Promise<PaymentMethod[]> {
    const customerResponse = await this.stripe.customers.retrieve(customerId);
    const customer = (customerResponse as any).data ?? customerResponse;
    const defaultPaymentMethodId =
      'deleted' in customer && customer.deleted
        ? undefined
        : customer.invoice_settings?.default_payment_method;

    const paymentMethods = await this.stripe.paymentMethods.list({
      customer: customerId,
      type: 'card',
    });

    return paymentMethods.data.map((pm) => ({
      id: pm.id,
      type: 'card' as const,
      card: pm.card
        ? {
            brand: pm.card.brand,
            last4: pm.card.last4,
            expMonth: pm.card.exp_month,
            expYear: pm.card.exp_year,
          }
        : undefined,
      isDefault: pm.id === defaultPaymentMethodId,
    }));
  }

  /**
   * Get invoice
   */
  async getInvoice(invoiceId: string): Promise<Invoice> {
    const stripeInvoice = await this.stripe.invoices.retrieve(invoiceId);

    return {
      id: stripeInvoice.id,
      subscriptionId: stripeInvoice.subscription as string,
      customerId: stripeInvoice.customer as string,
      amount: stripeInvoice.amount_due / 100,
      currency: stripeInvoice.currency,
      status: stripeInvoice.status as any,
      dueDate: new Date(stripeInvoice.due_date! * 1000),
      paidAt: stripeInvoice.status_transitions.paid_at
        ? new Date(stripeInvoice.status_transitions.paid_at * 1000)
        : undefined,
      invoiceNumber: stripeInvoice.number || '',
      invoicePdf: stripeInvoice.invoice_pdf || undefined,
      lineItems: stripeInvoice.lines.data.map((line) => ({
        description: line.description || '',
        quantity: line.quantity || 1,
        unitPrice: (line.price?.unit_amount || 0) / 100,
        amount: (line.amount || 0) / 100,
      })),
      createdAt: new Date(stripeInvoice.created * 1000),
    };
  }

  /**
   * List invoices for customer
   */
  async listInvoices(customerId: string, limit = 10): Promise<Invoice[]> {
    const stripeInvoices = await this.stripe.invoices.list({
      customer: customerId,
      limit,
    });

    return stripeInvoices.data.map((invoice) => ({
      id: invoice.id,
      subscriptionId: invoice.subscription as string,
      customerId: invoice.customer as string,
      amount: invoice.amount_due / 100,
      currency: invoice.currency,
      status: invoice.status as any,
      dueDate: new Date(invoice.due_date! * 1000),
      paidAt: invoice.status_transitions.paid_at
        ? new Date(invoice.status_transitions.paid_at * 1000)
        : undefined,
      invoiceNumber: invoice.number || '',
      invoicePdf: invoice.invoice_pdf || undefined,
      lineItems: invoice.lines.data.map((line) => ({
        description: line.description || '',
        quantity: line.quantity || 1,
        unitPrice: (line.price?.unit_amount || 0) / 100,
        amount: (line.amount || 0) / 100,
      })),
      createdAt: new Date(invoice.created * 1000),
    }));
  }

  /**
   * Generate custom invoice PDF
   */
  async generateInvoicePDF(invoice: Invoice): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const doc = new PDFDocument();
      const chunks: Buffer[] = [];

      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', reject);

      // Header
      doc
        .fontSize(20)
        .text('INVOICE', { align: 'center' })
        .moveDown();

      // Invoice details
      doc
        .fontSize(12)
        .text(`Invoice Number: ${invoice.invoiceNumber}`)
        .text(`Date: ${invoice.createdAt.toLocaleDateString()}`)
        .text(`Due Date: ${invoice.dueDate.toLocaleDateString()}`)
        .text(`Status: ${invoice.status.toUpperCase()}`)
        .moveDown();

      // Line items
      doc.fontSize(14).text('Items:', { underline: true }).moveDown(0.5);

      invoice.lineItems.forEach((item) => {
        doc
          .fontSize(10)
          .text(
            `${item.description} - Qty: ${item.quantity} x $${item.unitPrice.toFixed(2)} = $${item.amount.toFixed(2)}`,
          );
      });

      doc.moveDown();

      // Total
      doc
        .fontSize(14)
        .text(`Total: $${invoice.amount.toFixed(2)} ${invoice.currency.toUpperCase()}`, {
          align: 'right',
        });

      doc.end();
    });
  }

  /**
   * Send invoice email
   */
  async sendInvoiceEmail(invoiceId: string): Promise<void> {
    await this.stripe.invoices.sendInvoice(invoiceId);
  }

  /**
   * Process refund
   */
  async processRefund(data: {
    paymentIntentId: string;
    amount?: number;
    reason?: 'duplicate' | 'fraudulent' | 'requested_by_customer';
  }): Promise<{ id: string; amount: number; status: string }> {
    const refund = await this.stripe.refunds.create({
      payment_intent: data.paymentIntentId,
      amount: data.amount ? Math.round(data.amount * 100) : undefined,
      reason: data.reason,
    });

    return {
      id: refund.id,
      amount: refund.amount / 100,
      status: refund.status,
    };
  }

  /**
   * Retry failed payment
   */
  async retryPayment(invoiceId: string): Promise<Invoice> {
    const invoice = await this.stripe.invoices.pay(invoiceId);

    return {
      id: invoice.id,
      subscriptionId: invoice.subscription as string,
      customerId: invoice.customer as string,
      amount: invoice.amount_due / 100,
      currency: invoice.currency,
      status: invoice.status as any,
      dueDate: new Date(invoice.due_date! * 1000),
      paidAt: invoice.status_transitions.paid_at
        ? new Date(invoice.status_transitions.paid_at * 1000)
        : undefined,
      invoiceNumber: invoice.number || '',
      invoicePdf: invoice.invoice_pdf || undefined,
      lineItems: [],
      createdAt: new Date(invoice.created * 1000),
    };
  }

  /**
   * Get upcoming invoice preview
   */
  async getUpcomingInvoice(subscriptionId: string): Promise<Invoice> {
    const invoice = await this.stripe.invoices.retrieveUpcoming({
      subscription: subscriptionId,
    });

    return {
      id: 'upcoming',
      subscriptionId: subscriptionId,
      customerId: invoice.customer as string,
      amount: invoice.amount_due / 100,
      currency: invoice.currency,
      status: 'draft',
      dueDate: new Date(invoice.period_end * 1000),
      invoiceNumber: 'UPCOMING',
      lineItems: invoice.lines.data.map((line) => ({
        description: line.description || '',
        quantity: line.quantity || 1,
        unitPrice: (line.price?.unit_amount || 0) / 100,
        amount: (line.amount || 0) / 100,
      })),
      createdAt: new Date(),
    };
  }

  /**
   * Update billing details
   */
  async updateBillingDetails(data: {
    customerId: string;
    email?: string;
    name?: string;
    address?: {
      line1: string;
      line2?: string;
      city: string;
      state: string;
      postal_code: string;
      country: string;
    };
    taxId?: string;
  }): Promise<void> {
    await this.stripe.customers.update(data.customerId, {
      email: data.email,
      name: data.name,
      address: data.address,
    });

    if (data.taxId) {
      const existing = await this.stripe.customers.listTaxIds(data.customerId, {
        limit: 100,
      });
      const hasTaxId = existing.data.some((t) => t.value === data.taxId);
      if (!hasTaxId) {
        await this.stripe.customers.createTaxId(data.customerId, {
          type: 'us_ein',
          value: data.taxId,
        });
      }
    }
  }

  /**
   * Calculate tax
   */
  async calculateTax(data: {
    amount: number;
    country: string;
    state?: string;
  }): Promise<{ taxAmount: number; taxRate: number }> {
    // Simplified tax calculation
    // In production, use Stripe Tax or TaxJar
    const taxRates: Record<string, number> = {
      US: 0.07, // 7% average
      CA: 0.13, // 13% HST
      GB: 0.2, // 20% VAT
      EU: 0.21, // 21% average VAT
    };

    const taxRate = taxRates[data.country] || 0;
    const taxAmount = data.amount * taxRate;

    return {
      taxAmount,
      taxRate,
    };
  }
}
