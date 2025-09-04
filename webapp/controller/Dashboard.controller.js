sap.ui.define([
	"sap/ui/core/mvc/Controller",
	"sap/m/MessageToast",
	"sap/m/MessageBox",
	"sap/ui/model/json/JSONModel"
], function (Controller, MessageToast, MessageBox, JSONModel) {
	"use strict";

	return Controller.extend("EHSM_PORTAL.controller.Dashboard", {

		onInit: function () {
			// Check if user is logged in
			this._checkAuthentication();
			
			// Initialize dashboard model
			var oDashboardModel = new JSONModel({
				user: {
					empId: ""
				}
			});
			this.getView().setModel(oDashboardModel);
			
			// Load user info
			this._loadUserInfo();
		},

		_checkAuthentication: function () {
			var sUserData = sessionStorage.getItem("ehsmUser");
			if (!sUserData) {
				// User not logged in, redirect to login
				var oRouter = this.getOwnerComponent().getRouter();
				oRouter.navTo("login");
				return false;
			}
			return true;
		},

		_loadUserInfo: function () {
			var sUserData = sessionStorage.getItem("ehsmUser");
			if (sUserData) {
				var oUser = JSON.parse(sUserData);
				var oModel = this.getView().getModel();
				oModel.setProperty("/user", oUser);
			}
		},

		onIncidentTilePress: function () {
			MessageToast.show("Opening Incident Management...");
			var oRouter = this.getOwnerComponent().getRouter();
			oRouter.navTo("incidentManagement");
		},

		onRiskTilePress: function () {
			MessageToast.show("Opening Risk Management...");
			var oRouter = this.getOwnerComponent().getRouter();
			oRouter.navTo("riskManagement");
		},

		_showModuleComingSoon: function (sModuleName) {
			MessageBox.information(
				sModuleName + " module is ready to be implemented.\n\n" +
				"The OData services are configured and the dashboard is set up.\n" +
				"You can now add the detailed views for managing " + sModuleName.toLowerCase() + ".",
				{
					title: sModuleName + " Ready",
					actions: [MessageBox.Action.OK]
				}
			);
		},

		onLogout: function () {
			MessageBox.confirm(
				"Are you sure you want to logout?",
				{
					title: "Confirm Logout",
					actions: [MessageBox.Action.YES, MessageBox.Action.NO],
					onClose: function (sAction) {
						if (sAction === MessageBox.Action.YES) {
							// Clear session storage
							sessionStorage.removeItem("ehsmUser");
							
							MessageToast.show("Logged out successfully");
							
							// Navigate back to login
							var oRouter = this.getOwnerComponent().getRouter();
							oRouter.navTo("login");
						}
					}.bind(this)
				}
			);
		}
	});
});
