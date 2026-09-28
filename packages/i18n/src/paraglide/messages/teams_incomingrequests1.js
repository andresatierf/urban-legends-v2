/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Teams_Incomingrequests1Inputs */

const en_teams_incomingrequests1 = /** @type {(inputs: Teams_Incomingrequests1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Requests to join`)
};

const pt_teams_incomingrequests1 = /** @type {(inputs: Teams_Incomingrequests1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Pedidos para entrar`)
};

/**
* | output |
* | --- |
* | "Requests to join" |
*
* @param {Teams_Incomingrequests1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_incomingrequests1 = /** @type {((inputs?: Teams_Incomingrequests1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_Incomingrequests1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_incomingrequests1(inputs)
	return en_teams_incomingrequests1(inputs)
});
export { teams_incomingrequests1 as "teams.incomingRequests" }