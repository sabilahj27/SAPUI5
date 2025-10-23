sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/model/json/JSONModel",
    "sap/ui/model/Filter",
    "sap/ui/model/FilterOperator",
    "sap/m/MessageToast"
], (Controller, JSONModel, Filter, FilterOperator, MessageToast) => {
    "use strict";

    return Controller.extend("ui5.walkthrough.controller.InvoiceList", {
        onInit() {
            const oViewModel = new JSONModel({
                currency: "EUR"
            });
            this.getView().setModel(oViewModel, "view");
        },
        onDataSourceChange(oEvent) {
            const key = oEvent.getParameter("item").getKey();
            key === "local" ? this.onLoadLocalData() : this.onLoadRemoteData();
        },
        onSelectInvoice(oEvent) {
            const oItem = oEvent.getParameter("listItem") || oEvent.getSource();
            const sPath = oItem.getBindingContext("invoice").getPath();
            const oRouter = this.getOwnerComponent().getRouter();

            oRouter.navTo("detail", {
                invoicePath: window.encodeURIComponent(sPath.substring(1))
            });
        },
        onLoadLocalData() {
            sap.ui.require(["ui5/walkthrough/localService/mockserver"], (mockserver) => {
                mockserver.init(); // inisialisasi MockServer
                const oMockModel = new sap.ui.model.odata.v2.ODataModel(
                    sap.ui.require.toUrl("ui5/walkthrough") + "/V2/Northwind/Northwind.svc/"
                );
                this.getView().setModel(oMockModel, "invoice");
                sap.m.MessageToast.show("Loaded local OData mock data!");
            });
        },
        onLoadRemoteData() {
            const oODataModel = this.getOwnerComponent().getModel("invoice");
            this.getView().setModel(oODataModel, "invoice");
            MessageToast.show("Loaded remote OData data!");
        },

        onFilterInvoices(oEvent) {
            // build filter array
            const aFilter = [];
            const sQuery = oEvent.getParameter("query");
            if (sQuery) {
                aFilter.push(new Filter("ProductName", FilterOperator.Contains, sQuery));
            }

            // filter binding
            const oList = this.byId("invoiceList");
            const oBinding = oList.getBinding("items");
            oBinding.filter(aFilter);
        },
        onPress(oEvent) {
            const oItem = oEvent.getSource();
            const oRouter = this.getOwnerComponent().getRouter();
            oRouter.navTo("detail", {
                invoicePath: window.encodeURIComponent(oItem.getBindingContext("invoice").getPath().substring(1))
            });
        }
    });
});