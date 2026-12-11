/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ team: NonNullable<unknown> }} Teams_Requesttojoinnamed3Inputs */

const en_teams_requesttojoinnamed3 = /** @type {(inputs: Teams_Requesttojoinnamed3Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Request to join ${i?.team}`)
};

const pt_teams_requesttojoinnamed3 = /** @type {(inputs: Teams_Requesttojoinnamed3Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Pedir para entrar em ${i?.team}`)
};

/**
* | output |
* | --- |
* | "Request to join {team}" |
*
* @param {Teams_Requesttojoinnamed3Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_requesttojoinnamed3 = /** @type {((inputs: Teams_Requesttojoinnamed3Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_Requesttojoinnamed3Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_requesttojoinnamed3(inputs)
	return en_teams_requesttojoinnamed3(inputs)
});
export { teams_requesttojoinnamed3 as "teams.requestToJoinNamed" }