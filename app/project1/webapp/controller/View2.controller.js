sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/ui/model/Sorter",
    "sap/m/ViewSettingsDialog",
    "sap/m/ViewSettingsItem"
], (Controller, Filter, FilterOperator, Sorter, ViewSettingsDialog, ViewSettingsItem) => {
    "use strict";

    return Controller.extend("project1.controller.View2", {
        onInit() {
            // Optional: Add any initialization logic here
        },

        // NAVIGATION LOGIC - UNCHANGED
        onRowPress(oEvent) {
            // Get the binding context of the pressed row
            const oContext = oEvent.getSource().getBindingContext();
            const sInvoiceNo = oContext.getProperty("InvoiceNo");
            
            // Navigate to View1 with the invoice number
            const oRouter = this.getOwnerComponent().getRouter();
            oRouter.navTo("RouteView1", {
                invoiceNo: sInvoiceNo
            });
        },

        // SEARCH FUNCTIONALITY
        onSearch(oEvent) {
            const sQuery = oEvent.getParameter("query");
            const oTable = this.byId("invoiceHeaderTable");
            const oBinding = oTable.getBinding("items");

            if (!oBinding) {
                return;
            }

            let aFilters = [];

            if (sQuery && sQuery.length > 0) {
                // Create filters for multiple fields
                const aSearchFilters = [
                    new Filter("InvoiceNo", FilterOperator.Contains, sQuery),
                    new Filter("CustomerID", FilterOperator.Contains, sQuery),
                    new Filter("BillTo", FilterOperator.Contains, sQuery),
                    new Filter("ShipTo", FilterOperator.Contains, sQuery),
                    new Filter("Type", FilterOperator.Contains, sQuery),
                    new Filter("Phone", FilterOperator.Contains, sQuery),
                    new Filter("Email", FilterOperator.Contains, sQuery)
                ];

                // Combine with OR
                aFilters.push(new Filter({
                    filters: aSearchFilters,
                    and: false
                }));
            }

            oBinding.filter(aFilters);
        },

        // SORT FUNCTIONALITY
        onSortPress() {
            if (!this._oSortDialog) {
                this._oSortDialog = new ViewSettingsDialog({
                    title: "Sort",
                    sortItems: [
                        new ViewSettingsItem({
                            key: "InvoiceNo",
                            text: "Invoice No"
                        }),
                        new ViewSettingsItem({
                            key: "InvoiceDate",
                            text: "Invoice Date"
                        }),
                        new ViewSettingsItem({
                            key: "CustomerID",
                            text: "Customer ID"
                        }),
                        new ViewSettingsItem({
                            key: "BillTo",
                            text: "Bill To"
                        }),
                        new ViewSettingsItem({
                            key: "Type",
                            text: "Type"
                        })
                    ],
                    confirm: this.onSortConfirm.bind(this)
                });
            }
            this._oSortDialog.open();
        },

        onSortConfirm(oEvent) {
            const oTable = this.byId("invoiceHeaderTable");
            const oBinding = oTable.getBinding("items");
            const sSortPath = oEvent.getParameter("sortItem").getKey();
            const bDescending = oEvent.getParameter("sortDescending");

            const oSorter = new Sorter(sSortPath, bDescending);
            oBinding.sort(oSorter);
        }
    });
});