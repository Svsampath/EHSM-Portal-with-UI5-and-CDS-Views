sap.ui.define([
	"sap/ui/core/mvc/Controller",
	"sap/m/MessageToast",
	"sap/ui/model/json/JSONModel"
], function (Controller, MessageToast, JSONModel) {
	"use strict";

	return Controller.extend("EHSM_PORTAL.controller.Login", {

		onInit: function () {
			var oLoginModel = new JSONModel({
				empId: "",
				password: ""
			});
			this.getView().setModel(oLoginModel);
			
			// Set up login service model
			var oLoginService = this.getOwnerComponent().getModel("ZSAM_EHSM_LOGIN_CDS");
			if (!oLoginService) {
				var oLoginService = new sap.ui.model.odata.v2.ODataModel("/sap/opu/odata/sap/ZSAM_EHSM_LOGIN_CDS/", {
					defaultBindingMode: sap.ui.model.BindingMode.TwoWay
				});
				this.getView().setModel(oLoginService, "loginService");
			}
		},

		onLogin: function () {
			var oModel = this.getView().getModel();
			var sEmpId = oModel.getProperty("/empId");
			var sPassword = oModel.getProperty("/password");
			var oMessageStrip = this.byId("messageStrip");

			// Validate input fields
			if (!sEmpId || !sPassword) {
				this._showMessage("Please enter both Employee ID and Password", "Error");
				return;
			}

			// Show loading message
			this._showMessage("Authenticating...", "Information");
			var oLoginButton = this.byId("loginButton");
			oLoginButton.setEnabled(false);

			// Get login service model
			var oLoginService = this.getView().getModel("loginService") || 
								this.getOwnerComponent().getModel("ZSAM_EHSM_LOGIN_CDS");

			if (!oLoginService) {
				oLoginService = new sap.ui.model.odata.v2.ODataModel("/sap/opu/odata/sap/ZSAM_EHSM_LOGIN_CDS/", {
					defaultBindingMode: sap.ui.model.BindingMode.TwoWay
				});
			}

			// Authenticate with OData service
			var sPath = "/ZSAM_EHSM_LOGIN('" + sEmpId + "')";
			
			oLoginService.read(sPath, {
				success: function (oData) {
					if (oData && oData.password === sPassword) {
						// Login successful
						this._showMessage("Login successful! Redirecting...", "Success");
						
						// Store user session
						sessionStorage.setItem("ehsmUser", JSON.stringify({
							empId: sEmpId,
							loginTime: new Date().toISOString()
						}));
						
						// Navigate to dashboard
						setTimeout(function () {
							var oRouter = this.getOwnerComponent().getRouter();
							oRouter.navTo("dashboard");
						}.bind(this), 1500);
						
					} else {
						// Invalid password
						this._showMessage("Invalid Employee ID or Password", "Error");
						oLoginButton.setEnabled(true);
					}
				}.bind(this),
				error: function (oError) {
					// User not found or service error
					this._showMessage("Invalid Employee ID or Password", "Error");
					oLoginButton.setEnabled(true);
				}.bind(this)
			});
		},

		_showMessage: function (sMessage, sType) {
			var oMessageStrip = this.byId("messageStrip");
			oMessageStrip.setText(sMessage);
			oMessageStrip.setType(sType);
			oMessageStrip.setVisible(true);
		},

		onAfterRendering: function () {
			// Set focus to employee ID field
			setTimeout(function () {
				this.byId("empIdInput").focus();
			}.bind(this), 100);
		}
	});
});
