sap.ui.define([
	"sap/ui/core/mvc/Controller",
	"sap/m/MessageToast",
	"sap/ui/model/json/JSONModel",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator"
], function (Controller, MessageToast, JSONModel, Filter, FilterOperator) {
	"use strict";

	return Controller.extend("EHSM_PORTAL.controller.IncidentManagement", {

		onInit: function () {
			// Initialize incident model
			var oIncidentModel = new JSONModel({
				incidents: []
			});
			this.getView().setModel(oIncidentModel);

			// Load incident data
			this.loadIncidentData();
		},

		loadIncidentData: function () {
			var oIncidentService = this.getOwnerComponent().getModel("ZSAM_EHSM_IM_CDS");
			if (!oIncidentService) {
				oIncidentService = new sap.ui.model.odata.v2.ODataModel("/sap/opu/odata/sap/ZSAM_EHSM_IM_CDS/", {
					defaultBindingMode: sap.ui.model.BindingMode.OneWay
				});
			}

			MessageToast.show("Loading incident data...");

			oIncidentService.read("/ZSAM_EHSM_IM", {
				success: function (oData) {
					var aIncidents = oData.results || [];
					var oModel = this.getView().getModel();
					oModel.setProperty("/incidents", aIncidents);
					MessageToast.show("Loaded " + aIncidents.length + " incidents");
				}.bind(this),
				error: function (oError) {
					MessageToast.show("Error loading incident data");
					console.error("Error loading incidents:", oError);
				}
			});
		},

		onRefresh: function () {
			this.loadIncidentData();
		},

		onSearch: function (oEvent) {
			// Build filter array
			var aFilters = [];
			var sQuery = oEvent.getSource().getValue();
			if (sQuery && sQuery.length > 0) {
				var filter1 = new Filter("id", FilterOperator.Contains, sQuery);
				var filter2 = new Filter("title", FilterOperator.Contains, sQuery);
				aFilters = new Filter([filter1, filter2], false); // The 'false' parameter creates an OR filter
			}

			// Get the table and its binding
			var oTable = this.byId("incidentTable");
			var oBinding = oTable.getBinding("items");

			// Apply the filter
			oBinding.filter(aFilters, "Application");
		},

		onNavBack: function () {
			var oRouter = this.getOwnerComponent().getRouter();
			oRouter.navTo("dashboard");
		}
	});
});