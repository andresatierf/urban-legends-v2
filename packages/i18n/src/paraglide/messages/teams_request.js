/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Teams_RequestInputs */

const en_teams_request = /** @type {(inputs: Teams_RequestInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Request`)
};

const pt_teams_request = /** @type {(inputs: Teams_RequestInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Pedir`)
};

/**
* | output |
* | --- |
* | "Request" |
*
* @param {Teams_RequestInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_request = /** @type {((inputs?: Teams_RequestInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_RequestInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_request(inputs)
	return en_teams_request(inputs)
});
export { teams_request as "teams.request" }