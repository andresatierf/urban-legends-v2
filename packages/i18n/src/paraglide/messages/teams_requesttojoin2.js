/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Teams_Requesttojoin2Inputs */

const en_teams_requesttojoin2 = /** @type {(inputs: Teams_Requesttojoin2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Request to join`)
};

const pt_teams_requesttojoin2 = /** @type {(inputs: Teams_Requesttojoin2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Pedir para entrar`)
};

/**
* | output |
* | --- |
* | "Request to join" |
*
* @param {Teams_Requesttojoin2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_requesttojoin2 = /** @type {((inputs?: Teams_Requesttojoin2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_Requesttojoin2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_requesttojoin2(inputs)
	return en_teams_requesttojoin2(inputs)
});
export { teams_requesttojoin2 as "teams.requestToJoin" }