const mongoose = require('mongoose');

const QuoteModel = mongoose.model('Quote');
const InvoiceModel = mongoose.model('Invoice');
const { calculate } = require('@/helpers');
const { increaseBySettingKey } = require('@/middlewares/settings');

// Convert a quote to an invoice
const convert = async (req, res) => {
  const quote = await QuoteModel.findOne({ _id: req.params.id, removed: false });

  if (!quote) {
    return res.status(404).json({
      success: false,
      result: null,
      message: 'Quote not found',
    });
  }

  if (quote.converted) {
    return res.status(400).json({
      success: false,
      result: null,
      message: 'Quote already converted to Invoice',
    });
  }

  // Build invoice body from quote
  const invoiceBody = {
    client: quote.client,
    number: quote.number,
    year: quote.year,
    date: quote.date,
    expiredDate: quote.expiredDate,
    items: quote.items,
    taxRate: quote.taxRate,
    subTotal: quote.subTotal,
    taxTotal: quote.taxTotal,
    total: quote.total,
    currency: quote.currency,
    discount: quote.discount || 0,
    notes: quote.notes,
    status: 'draft',
    paymentStatus: 'unpaid',
    createdBy: req.admin._id,
    converted: {
      from: 'quote',
      quote: quote._id,
    },
  };

  const newInvoice = await new InvoiceModel(invoiceBody).save();
  const fileId = 'invoice-' + newInvoice._id + '.pdf';
  await InvoiceModel.findOneAndUpdate({ _id: newInvoice._id }, { pdf: fileId }).exec();

  // Mark the quote as converted
  await QuoteModel.findOneAndUpdate({ _id: quote._id }, { converted: true }).exec();

  increaseBySettingKey({ settingKey: 'last_invoice_number' });

  return res.status(200).json({
    success: true,
    result: newInvoice,
    message: 'Quote converted to Invoice successfully',
  });
};

module.exports = convert;

