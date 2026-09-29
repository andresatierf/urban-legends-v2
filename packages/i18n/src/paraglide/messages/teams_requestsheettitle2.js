/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ team: NonNullable<unknown> }} Teams_Requestsheettitle2Inputs */

const en_teams_requestsheettitle2 = /** @type {(inputs: Teams_Requestsheettitle2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Request to join ${i?.team}`)
};

const pt_teams_requestsheettitle2 = /** @type {(inputs: Teams_Requestsheettitle2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Pedir para entrar em ${i?.team}`)
};

/**
* | output |
* | --- |
* | "Request to join {team}" |
*
* @param {Teams_Requestsheettitle2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_requestsheettitle2 = /** @type {((inputs: Teams_Requestsheettitle2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_Requestsheettitle2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_requestsheettitle2(inputs)
	return en_teams_requestsheettitle2(inputs)
});
export { teams_requestsheettitle2 as "teams.requestSheetTitle" }