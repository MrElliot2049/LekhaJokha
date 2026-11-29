require('dotenv').config({ path: '.env' });
require('dotenv').config({ path: '.env.local' });

const mongoose = require('mongoose');

async function seedDatabase() {
  try {
    await mongoose.connect(process.env.DATABASE);

    const Admin = require('../models/coreModels/Admin');
    const Setting = require('../models/coreModels/Setting');
    const Client = require('../models/appModels/Client');
    const PaymentMode = require('../models/appModels/PaymentMode');
    const Taxes = require('../models/appModels/Taxes');
    const Invoice = require('../models/appModels/Invoice');
    const Quote = require('../models/appModels/Quote');
    const Payment = require('../models/appModels/Payment');

    const admin = await Admin.findOne({ removed: false });
    if (!admin) {
      console.log('🚫 No admin user found. Run `npm run setup` first.');
      process.exit(1);
    }

    const currencySetting = await Setting.findOne({ settingKey: 'default_currency_code' });
    const currency = currencySetting?.settingValue || 'USD';

    // 1. Seed Payment Modes
    let paymentModes = await PaymentMode.find({ removed: false });
    if (paymentModes.length === 0) {
      paymentModes = await PaymentMode.insertMany([
        { name: 'Cash', description: 'Cash payment', isDefault: true },
        { name: 'Bank Transfer', description: 'NEFT / RTGS / Wire transfer' },
        { name: 'UPI', description: 'Unified Payments Interface' },
        { name: 'Credit Card', description: 'Card payment' },
      ]);
      console.log('👍 PaymentModes seeded:', paymentModes.length);
    }

    // 2. Seed Taxes
    const existingTaxes = await Taxes.countDocuments({ removed: false });
    if (existingTaxes === 0) {
      await Taxes.insertMany([
        { taxName: 'Tax 0%', taxValue: 0, isDefault: true },
        { taxName: 'GST 5%', taxValue: 5 },
        { taxName: 'GST 12%', taxValue: 12 },
        { taxName: 'GST 18%', taxValue: 18 },
      ]);
      console.log('👍 Taxes seeded: 4');
    }

    // 3. Seed Clients
    let clients = await Client.find({ removed: false });
    if (clients.length === 0) {
      clients = await Client.insertMany([
        {
          name: 'Aarav Sharma Enterprises',
          email: 'billing@aaraventerprises.in',
          phone: '+91 98765 43210',
          country: 'India',
          address: '42 MG Road, Bengaluru, Karnataka',
          createdBy: admin._id,
          assigned: admin._id,
        },
        {
          name: 'Priya Mehta Studios',
          email: 'accounts@priyamehtastudios.com',
          phone: '+91 98201 11223',
          country: 'India',
          address: '15 Bandra West, Mumbai, Maharashtra',
          createdBy: admin._id,
          assigned: admin._id,
        },
        {
          name: 'Horizon Tech Solutions',
          email: 'finance@horizontech.io',
          phone: '+1 415 555 0198',
          country: 'United States',
          address: '500 Howard St, San Francisco, CA',
          createdBy: admin._id,
          assigned: admin._id,
        },
        {
          name: 'Vikram Patel Logistics',
          email: 'ap@patellogistics.in',
          phone: '+91 98980 55443',
          country: 'India',
          address: '88 SG Highway, Ahmedabad, Gujarat',
          createdBy: admin._id,
          assigned: admin._id,
        },
        {
          name: 'Neha Kapoor Designs',
          email: 'hello@nehakapoordesigns.in',
          phone: '+91 98111 77889',
          country: 'India',
          address: '21 Connaught Place, New Delhi',
          createdBy: admin._id,
          assigned: admin._id,
        },
      ]);
      console.log('👍 Clients seeded:', clients.length);
    }

    const now = new Date();
    const year = now.getFullYear();
    const daysFromNow = (days) => new Date(now.getTime() + days * 24 * 60 * 60 * 1000);

    // 4. Seed Quotes
    const existingQuotes = await Quote.countDocuments({ removed: false });
    if (existingQuotes === 0) {
      const quotesData = [
        {
          createdBy: admin._id,
          number: 1,
          year,
          date: daysFromNow(-12),
          expiredDate: daysFromNow(18),
          client: clients[0]._id,
          items: [
            { itemName: 'ERP Implementation', description: 'Initial setup & data migration', quantity: 1, price: 2500, total: 2500 },
            { itemName: 'Staff Training', description: '3-day onboarding workshop', quantity: 3, price: 300, total: 900 },
          ],
          taxRate: 18,
          subTotal: 3400,
          taxTotal: 612,
          total: 4012,
          currency,
          status: 'accepted',
          notes: 'Approved by client over email.',
        },
        {
          createdBy: admin._id,
          number: 2,
          year,
          date: daysFromNow(-8),
          expiredDate: daysFromNow(22),
          client: clients[1]._id,
          items: [
            { itemName: 'Brand Identity Package', description: 'Logo, typography & guidelines', quantity: 1, price: 1800, total: 1800 },
          ],
          taxRate: 18,
          subTotal: 1800,
          taxTotal: 324,
          total: 2124,
          currency,
          status: 'sent',
          notes: 'Awaiting client confirmation.',
        },
        {
          createdBy: admin._id,
          number: 3,
          year,
          date: daysFromNow(-4),
          expiredDate: daysFromNow(26),
          client: clients[2]._id,
          items: [
            { itemName: 'Cloud Architecture Audit', description: 'Security & cost review', quantity: 1, price: 3200, total: 3200 },
          ],
          taxRate: 0,
          subTotal: 3200,
          taxTotal: 0,
          total: 3200,
          currency,
          status: 'pending',
          notes: 'Export service - zero rated.',
        },
        {
          createdBy: admin._id,
          number: 4,
          year,
          date: daysFromNow(-1),
          expiredDate: daysFromNow(29),
          client: clients[3]._id,
          items: [
            { itemName: 'Fleet Tracking Portal', description: 'Custom dashboard module', quantity: 1, price: 4500, total: 4500 },
          ],
          taxRate: 18,
          subTotal: 4500,
          taxTotal: 810,
          total: 5310,
          currency,
          status: 'draft',
          notes: 'Draft quote for Q2.',
        },
      ];
      await Quote.insertMany(quotesData);
      console.log('👍 Quotes seeded:', quotesData.length);
    }

    // 5. Seed Invoices & Payments
    const existingInvoices = await Invoice.countDocuments({ removed: false });
    if (existingInvoices === 0) {
      const invoicesData = [
        {
          createdBy: admin._id,
          number: 1,
          year,
          date: daysFromNow(-20),
          expiredDate: daysFromNow(10),
          client: clients[0]._id,
          items: [
            { itemName: 'ERP Implementation', description: 'Phase 1 delivery', quantity: 1, price: 2500, total: 2500 },
          ],
          taxRate: 18,
          subTotal: 2500,
          taxTotal: 450,
          total: 2950,
          credit: 2950,
          currency,
          paymentStatus: 'paid',
          status: 'sent',
          notes: 'Paid in full.',
        },
        {
          createdBy: admin._id,
          number: 2,
          year,
          date: daysFromNow(-15),
          expiredDate: daysFromNow(15),
          client: clients[1]._id,
          items: [
            { itemName: 'Website Redesign', description: 'Responsive UI & CMS', quantity: 1, price: 2000, total: 2000 },
            { itemName: 'SEO Setup', description: 'On-page optimization', quantity: 1, price: 500, total: 500 },
          ],
          taxRate: 18,
          subTotal: 2500,
          taxTotal: 450,
          total: 2950,
          credit: 1500,
          currency,
          paymentStatus: 'partially',
          status: 'sent',
          notes: '50% advance received.',
        },
        {
          createdBy: admin._id,
          number: 3,
          year,
          date: daysFromNow(-10),
          expiredDate: daysFromNow(20),
          client: clients[2]._id,
          items: [
            { itemName: 'API Integration', description: 'Payment & CRM sync', quantity: 2, price: 1200, total: 2400 },
          ],
          taxRate: 0,
          subTotal: 2400,
          taxTotal: 0,
          total: 2400,
          credit: 0,
          currency,
          paymentStatus: 'unpaid',
          status: 'pending',
          notes: 'Net 30 terms.',
        },
        {
          createdBy: admin._id,
          number: 4,
          year,
          date: daysFromNow(-35),
          expiredDate: daysFromNow(-5),
          client: clients[3]._id,
          items: [
            { itemName: 'Annual Maintenance', description: 'Server & DB support', quantity: 1, price: 1500, total: 1500 },
          ],
          taxRate: 18,
          subTotal: 1500,
          taxTotal: 270,
          total: 1770,
          credit: 0,
          currency,
          paymentStatus: 'unpaid',
          status: 'sent',
          isOverdue: true,
          notes: 'Payment reminder sent.',
        },
        {
          createdBy: admin._id,
          number: 5,
          year,
          date: daysFromNow(-2),
          expiredDate: daysFromNow(28),
          client: clients[4]._id,
          items: [
            { itemName: 'Consulting Retainer', description: 'Monthly advisory', quantity: 1, price: 1000, total: 1000 },
          ],
          taxRate: 18,
          subTotal: 1000,
          taxTotal: 180,
          total: 1180,
          credit: 1180,
          currency,
          paymentStatus: 'paid',
          status: 'sent',
          notes: 'Paid via UPI.',
        },
      ];

      const insertedInvoices = await Invoice.insertMany(invoicesData);
      console.log('👍 Invoices seeded:', insertedInvoices.length);

      const existingPayments = await Payment.countDocuments({ removed: false });
      if (existingPayments === 0) {
        const paymentsData = [
          {
            createdBy: admin._id,
            number: 1,
            client: clients[0]._id,
            invoice: insertedInvoices[0]._id,
            paymentMode: paymentModes[1]?._id,
            date: daysFromNow(-18),
            amount: 2950,
            currency,
            ref: 'NEFT-2026-001',
            description: 'Full payment for Invoice #1',
          },
          {
            createdBy: admin._id,
            number: 2,
            client: clients[1]._id,
            invoice: insertedInvoices[1]._id,
            paymentMode: paymentModes[2]?._id || paymentModes[0]?._id,
            date: daysFromNow(-14),
            amount: 1500,
            currency,
            ref: 'UPI-2026-042',
            description: 'Advance payment for Invoice #2',
          },
          {
            createdBy: admin._id,
            number: 3,
            client: clients[4]._id,
            invoice: insertedInvoices[4]._id,
            paymentMode: paymentModes[2]?._id || paymentModes[0]?._id,
            date: daysFromNow(-1),
            amount: 1180,
            currency,
            ref: 'UPI-2026-089',
            description: 'Full payment for Invoice #5',
          },
        ];

        const insertedPayments = await Payment.insertMany(paymentsData);
        console.log('👍 Payments seeded:', insertedPayments.length);

        await Invoice.findByIdAndUpdate(insertedInvoices[0]._id, { $push: { payment: insertedPayments[0]._id } });
        await Invoice.findByIdAndUpdate(insertedInvoices[1]._id, { $push: { payment: insertedPayments[1]._id } });
        await Invoice.findByIdAndUpdate(insertedInvoices[4]._id, { $push: { payment: insertedPayments[2]._id } });
      }
    }

    console.log('🥳 Seed completed successfully!');
    process.exit(0);
  } catch (err) {
    console.error('🚫 Seed error:', err);
    process.exit(1);
  }
}

seedDatabase();

