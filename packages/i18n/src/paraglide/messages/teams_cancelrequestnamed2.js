/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ team: NonNullable<unknown> }} Teams_Cancelrequestnamed2Inputs */

const en_teams_cancelrequestnamed2 = /** @type {(inputs: Teams_Cancelrequestnamed2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Cancel request to ${i?.team}`)
};

const pt_teams_cancelrequestnamed2 = /** @type {(inputs: Teams_Cancelrequestnamed2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Cancelar o pedido a ${i?.team}`)
};

/**
* | output |
* | --- |
* | "Cancel request to {team}" |
*
* @param {Teams_Cancelrequestnamed2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_cancelrequestnamed2 = /** @type {((inputs: Teams_Cancelrequestnamed2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_Cancelrequestnamed2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_cancelrequestnamed2(inputs)
	return en_teams_cancelrequestnamed2(inputs)
});
export { teams_cancelrequestnamed2 as "teams.cancelRequestNamed" }