sap.ui.define([
	"sap/ui/core/mvc/Controller",
	"sap/m/MessageToast",
	"sap/ui/model/json/JSONModel",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator"
], function (Controller, MessageToast, JSONModel, Filter, FilterOperator) {
	"use strict";

	return Controller.extend("EHSM_PORTAL.controller.RiskManagement", {

		onInit: function () {
			// Initialize risk model
			var oRiskModel = new JSONModel({
				risks: []
			});
			this.getView().setModel(oRiskModel);

			// Load risk data
			this.loadRiskData();
		},

		loadRiskData: function () {
			var oRiskService = this.getOwnerComponent().getModel("ZSAM_EHSM_RISK_MANAGEMENT_CDS");
			if (!oRiskService) {
				oRiskService = new sap.ui.model.odata.v2.ODataModel("/sap/opu/odata/sap/ZSAM_EHSM_RISK_MANAGEMENT_CDS/", {
					defaultBindingMode: sap.ui.model.BindingMode.OneWay
				});
			}

			MessageToast.show("Loading risk data...");

			oRiskService.read("/ZSAM_EHSM_RISK_MANAGEMENT", {
				success: function (oData) {
					var aRisks = oData.results || [];
					var oModel = this.getView().getModel();
					oModel.setProperty("/risks", aRisks);
					MessageToast.show("Loaded " + aRisks.length + " risk assessments");
				}.bind(this),
				error: function (oError) {
					MessageToast.show("Error loading risk data");
					console.error("Error loading risks:", oError);
				}
			});
		},

		onRefresh: function () {
			this.loadRiskData();
		},

		onSearch: function (oEvent) {
			// Build filter array
			var aFilters = [];
			var sQuery = oEvent.getSource().getValue();
			if (sQuery && sQuery.length > 0) {
				var filter1 = new Filter("risk_key_ref", FilterOperator.Contains, sQuery);
				var filter2 = new Filter("asmt_team_member", FilterOperator.Contains, sQuery);
				aFilters = new Filter([filter1, filter2], false); // The 'false' parameter creates an OR filter
			}

			// Get the table and its binding
			var oTable = this.byId("riskTable");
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