sap.ui.define([
    "sap/ui/core/mvc/Controller"
], (Controller) => {
    "use strict";

    return Controller.extend("project1.controller.View2", {
        onInit() {
            // Optional: Add any initialization logic here
        },

        onRowPress(oEvent) {
            // Get the binding context of the pressed row
            const oContext = oEvent.getSource().getBindingContext();
            const sInvoiceNo = oContext.getProperty("InvoiceNo");
            
            // Navigate to View1 with the invoice number
            const oRouter = this.getOwnerComponent().getRouter();
            oRouter.navTo("RouteView1", {
                invoiceNo: sInvoiceNo
            });
        }
    });
});