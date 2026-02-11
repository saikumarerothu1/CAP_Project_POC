sap.ui.define([
    "sap/ui/core/mvc/Controller"
], (Controller) => {
    "use strict";

    return Controller.extend("project1.controller.View1", {
        onInit() {
            const oRouter = this.getOwnerComponent().getRouter();
            oRouter.getRoute("RouteView1").attachPatternMatched(this._onPatternMatched, this);
        },

        _onPatternMatched(oEvent) {
            const sInvoiceNo = oEvent.getParameter("arguments").invoiceNo;
            this.getView().bindElement({
                path: `/InvoiceHeader('${sInvoiceNo}')`,
                parameters: {
                    $expand: 'Items'
                },
                events: {
                    dataReceived: () => {
                        this._calculateTotals();
                    }
                }
            });
        },

        _calculateTotals() {
            const oView = this.getView();
            const oContext = oView.getBindingContext();
            
            if (!oContext) {
                return;
            }

            const aItems = oContext.getProperty("Items") || [];
            
            let totalDiscount = 0;
            let totalTax = 0;
            let grossTotal = 0;

            aItems.forEach(item => {
                totalDiscount += parseFloat(item.Discount || 0);
                totalTax += parseFloat(item.Tax || 0);
                grossTotal += parseFloat(item.Amount || 0);
            });

            // Update the total fields
            oView.byId("valTotalDiscount").setText(totalDiscount.toFixed(2));
            oView.byId("valTotalTax").setText(totalTax.toFixed(2));
            oView.byId("valGrossTotal").setText(grossTotal.toFixed(2));
        },

        onPrintInvoice() {
            const oView = this.getView();
            const oContext = oView.getBindingContext();
            
            if (!oContext) {
                sap.m.MessageToast.show("No invoice data available to print");
                return;
            }

            const oData = oContext.getObject();
            const aItems = oData.Items || [];

            // Calculate totals
            let totalDiscount = 0;
            let totalTax = 0;
            let grossTotal = 0;

            aItems.forEach(item => {
                totalDiscount += parseFloat(item.Discount || 0);
                totalTax += parseFloat(item.Tax || 0);
                grossTotal += parseFloat(item.Amount || 0);
            });

            // Build items rows
            let itemsHTML = '';
            aItems.forEach(item => {
                itemsHTML += `
                    <tr>
                        <td>${item.MaterialNo || ''}</td>
                        <td style="text-align: center;">${item.Quantity || 0}</td>
                        <td style="text-align: right;">${parseFloat(item.UnitPrice || 0).toFixed(2)}</td>
                        <td style="text-align: right;">${parseFloat(item.Discount || 0).toFixed(2)}</td>
                        <td style="text-align: right;">${parseFloat(item.Tax || 0).toFixed(2)}</td>
                        <td style="text-align: right;"><strong>${parseFloat(item.Amount || 0).toFixed(2)}</strong></td>
                    </tr>
                `;
            });

            // Build the complete HTML
            const printContent = `
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="UTF-8">
                    <title>Tax Invoice - ${oData.InvoiceNo}</title>
                    <style>
                        @page {
                            size: A4;
                            margin: 15mm;
                        }
                        * {
                            margin: 0;
                            padding: 0;
                            box-sizing: border-box;
                        }
                        body {
                            font-family: Arial, sans-serif;
                            color: #333;
                            background: white;
                            -webkit-print-color-adjust: exact;
                            print-color-adjust: exact;
                        }
                        .invoice-container {
                            max-width: 100%;
                            margin: 0 auto;
                            padding: 20px;
                        }
                        .header {
                            display: table;
                            width: 100%;
                            margin-bottom: 20px;
                            padding-bottom: 15px;
                            border-bottom: 3px solid #0854a0;
                        }
                        .logo-section {
                            display: table-cell;
                            width: 35%;
                            vertical-align: middle;
                        }
                        .logo-section img {
                            max-width: 200px;
                            height: auto;
                        }
                        .company-info {
                            display: table-cell;
                            width: 65%;
                            text-align: right;
                            vertical-align: middle;
                            line-height: 1.8;
                            font-size: 14px;
                        }
                        .invoice-title {
                            text-align: center;
                            font-size: 32px;
                            font-weight: bold;
                            color: #0854a0;
                            margin: 25px 0;
                            letter-spacing: 1px;
                        }
                        .info-section {
                            display: table;
                            width: 100%;
                            margin-bottom: 25px;
                            table-layout: fixed;
                        }
                        .info-box {
                            display: table-cell;
                            width: 33.33%;
                            padding: 15px;
                            background-color: #f5f5f5;
                            vertical-align: top;
                        }
                        .info-box + .info-box {
                            border-left: 3px solid white;
                        }
                        .info-box h3 {
                            font-size: 14px;
                            font-weight: bold;
                            color: #0854a0;
                            margin-bottom: 12px;
                            border-bottom: 2px solid #0854a0;
                            padding-bottom: 6px;
                        }
                        .info-box p {
                            margin: 6px 0;
                            font-size: 13px;
                            line-height: 1.6;
                        }
                        .info-row {
                            margin: 6px 0;
                            font-size: 13px;
                            line-height: 1.7;
                        }
                        .info-label {
                            font-weight: bold;
                            display: inline-block;
                            width: 110px;
                        }
                        table {
                            width: 100%;
                            border-collapse: collapse;
                            margin: 25px 0;
                        }
                        th {
                            background-color: #0854a0;
                            color: white;
                            padding: 12px 8px;
                            text-align: left;
                            font-weight: bold;
                            font-size: 13px;
                        }
                        td {
                            padding: 10px 8px;
                            border-bottom: 1px solid #ddd;
                            font-size: 13px;
                        }
                        tbody tr:nth-child(even) {
                            background-color: #f9f9f9;
                        }
                        .totals-section {
                            margin-top: 30px;
                            float: right;
                            width: 420px;
                            border: 2px solid #0854a0;
                        }
                        .total-row {
                            display: table;
                            width: 100%;
                            padding: 10px 15px;
                        }
                        .total-row + .total-row {
                            border-top: 1px solid #ddd;
                        }
                        .total-row span:first-child {
                            display: table-cell;
                            width: 65%;
                            font-size: 14px;
                        }
                        .total-row span:last-child {
                            display: table-cell;
                            width: 35%;
                            text-align: right;
                            font-size: 14px;
                            font-weight: 500;
                        }
                        .total-row.grand-total {
                            background-color: #0854a0;
                            color: white;
                            font-weight: bold;
                        }
                        .total-row.grand-total span {
                            font-size: 15px;
                        }
                        .footer {
                            clear: both;
                            margin-top: 80px;
                            padding-top: 15px;
                            border-top: 2px solid #0854a0;
                            text-align: center;
                            font-size: 11px;
                            color: #666;
                            font-style: italic;
                        }
                        @media print {
                            body {
                                -webkit-print-color-adjust: exact;
                                print-color-adjust: exact;
                            }
                            .invoice-container {
                                padding: 0;
                            }
                        }
                    </style>
                </head>
                <body>
                    <div class="invoice-container">
                        
                        <!-- Header -->
                        <div class="header">
                            <div class="logo-section">
                                <img src="images/Pro.png" alt="Company Logo" />
                            </div>
                            <div class="company-info">
                                <p>Company Address line 1</p>
                                <p>Company Address line 2</p>
                                <p>Tel</p>
                                <p>eMail</p>
                            </div>
                        </div>

                        <!-- Title -->
                        <div class="invoice-title">TAX INVOICE</div>

                        <!-- Info Section -->
                        <div class="info-section">
                            <!-- Bill To -->
                            <div class="info-box">
                                <h3>Bill To</h3>
                                <p><strong>${oData.BillTo || ''}</strong></p>
                                <p>Phone: ${oData.Phone || ''}</p>
                                <p>Email: ${oData.Email || ''}</p>
                                <p>GSTIN: ${oData.GSTIN || ''}</p>
                                <p>PAN: ${oData.PAN || ''}</p>
                            </div>

                            <!-- Ship To -->
                            <div class="info-box">
                                <h3>Ship To</h3>
                                <p><strong>${oData.ShipTo || ''}</strong></p>
                            </div>

                            <!-- Invoice Info -->
                            <div class="info-box">
                                <div class="info-row">
                                    <span class="info-label">Date:</span>
                                    <span>${oData.InvoiceDate || ''}</span>
                                </div>
                                <div class="info-row">
                                    <span class="info-label">Invoice No:</span>
                                    <span>${oData.InvoiceNo || ''}</span>
                                </div>
                                <div class="info-row">
                                    <span class="info-label">Customer ID:</span>
                                    <span>${oData.CustomerID || ''}</span>
                                </div>
                                <div class="info-row">
                                    <span class="info-label">Type:</span>
                                    <span>${oData.Type || ''}</span>
                                </div>
                            </div>
                        </div>

                        <!-- Items Table -->
                        <table>
                            <thead>
                                <tr>
                                    <th>Material No.</th>
                                    <th style="text-align: center;">Quantity</th>
                                    <th style="text-align: right;">Unit Price</th>
                                    <th style="text-align: right;">Discount</th>
                                    <th style="text-align: right;">Tax</th>
                                    <th style="text-align: right;">Amount</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${itemsHTML}
                            </tbody>
                        </table>

                        <!-- Totals -->
                        <div class="totals-section">
                            <div class="total-row">
                                <span>Total Discount Amount:</span>
                                <span>${totalDiscount.toFixed(2)}</span>
                            </div>
                            <div class="total-row">
                                <span>Total Tax:</span>
                                <span>${totalTax.toFixed(2)}</span>
                            </div>
                            <div class="total-row grand-total">
                                <span>Gross Total:</span>
                                <span>${grossTotal.toFixed(2)}</span>
                            </div>
                        </div>

                        <!-- Footer -->
                        <div class="footer">
                            This is an automated invoice generated by the system and does not require a physical signature.
                        </div>

                    </div>
                </body>
                </html>
            `;

            // Create a hidden iframe for printing
            const iframe = document.createElement('iframe');
            iframe.style.position = 'absolute';
            iframe.style.width = '0';
            iframe.style.height = '0';
            iframe.style.border = 'none';
            document.body.appendChild(iframe);

            const iframeDoc = iframe.contentWindow.document;
            iframeDoc.open();
            iframeDoc.write(printContent);
            iframeDoc.close();

            // Wait for content to load then print
            iframe.contentWindow.onload = function() {
                setTimeout(function() {
                    iframe.contentWindow.focus();
                    iframe.contentWindow.print();
                    
                    // Remove iframe after printing
                    setTimeout(function() {
                        document.body.removeChild(iframe);
                    }, 1000);
                }, 500);
            };
        }
    });
});