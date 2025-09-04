sap.ui.define([
	"sap/ui/core/mvc/Controller"
], function (Controller) {
	"use strict";

	return Controller.extend("EHSM_PORTAL.controller.App", {
		onInit: function () {
			// Router is initialized in Component.js
		},
		
		getRouter: function () {
			return sap.ui.core.UIComponent.getRouterFor(this);
		}
	});
});
