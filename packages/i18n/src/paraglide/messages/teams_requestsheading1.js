/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Teams_Requestsheading1Inputs */

const en_teams_requestsheading1 = /** @type {(inputs: Teams_Requestsheading1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Join requests`)
};

const pt_teams_requestsheading1 = /** @type {(inputs: Teams_Requestsheading1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Pedidos de entrada`)
};

/**
* | output |
* | --- |
* | "Join requests" |
*
* @param {Teams_Requestsheading1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_requestsheading1 = /** @type {((inputs?: Teams_Requestsheading1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_Requestsheading1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_requestsheading1(inputs)
	return en_teams_requestsheading1(inputs)
});
export { teams_requestsheading1 as "teams.requestsHeading" }