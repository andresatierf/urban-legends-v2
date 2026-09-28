/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Teams_Norequests1Inputs */

const en_teams_norequests1 = /** @type {(inputs: Teams_Norequests1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`No one is asking to join.`)
};

const pt_teams_norequests1 = /** @type {(inputs: Teams_Norequests1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Ninguém está a pedir para entrar.`)
};

/**
* | output |
* | --- |
* | "No one is asking to join." |
*
* @param {Teams_Norequests1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_norequests1 = /** @type {((inputs?: Teams_Norequests1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_Norequests1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_norequests1(inputs)
	return en_teams_norequests1(inputs)
});
export { teams_norequests1 as "teams.noRequests" }