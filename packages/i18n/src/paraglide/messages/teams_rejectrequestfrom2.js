/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ name: NonNullable<unknown> }} Teams_Rejectrequestfrom2Inputs */

const en_teams_rejectrequestfrom2 = /** @type {(inputs: Teams_Rejectrequestfrom2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Reject request from ${i?.name}`)
};

const pt_teams_rejectrequestfrom2 = /** @type {(inputs: Teams_Rejectrequestfrom2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Rejeitar o pedido de ${i?.name}`)
};

/**
* | output |
* | --- |
* | "Reject request from {name}" |
*
* @param {Teams_Rejectrequestfrom2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_rejectrequestfrom2 = /** @type {((inputs: Teams_Rejectrequestfrom2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_Rejectrequestfrom2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_rejectrequestfrom2(inputs)
	return en_teams_rejectrequestfrom2(inputs)
});
export { teams_rejectrequestfrom2 as "teams.rejectRequestFrom" }