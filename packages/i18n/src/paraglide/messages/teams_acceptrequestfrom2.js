/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ name: NonNullable<unknown> }} Teams_Acceptrequestfrom2Inputs */

const en_teams_acceptrequestfrom2 = /** @type {(inputs: Teams_Acceptrequestfrom2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Accept request from ${i?.name}`)
};

const pt_teams_acceptrequestfrom2 = /** @type {(inputs: Teams_Acceptrequestfrom2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Aceitar o pedido de ${i?.name}`)
};

/**
* | output |
* | --- |
* | "Accept request from {name}" |
*
* @param {Teams_Acceptrequestfrom2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_acceptrequestfrom2 = /** @type {((inputs: Teams_Acceptrequestfrom2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_Acceptrequestfrom2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_acceptrequestfrom2(inputs)
	return en_teams_acceptrequestfrom2(inputs)
});
export { teams_acceptrequestfrom2 as "teams.acceptRequestFrom" }