/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ name: NonNullable<unknown> }} Teams_Requesttitle1Inputs */

const en_teams_requesttitle1 = /** @type {(inputs: Teams_Requesttitle1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Ask to join ${i?.name}`)
};

const pt_teams_requesttitle1 = /** @type {(inputs: Teams_Requesttitle1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Pedir para entrar em ${i?.name}`)
};

/**
* | output |
* | --- |
* | "Ask to join {name}" |
*
* @param {Teams_Requesttitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_requesttitle1 = /** @type {((inputs: Teams_Requesttitle1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_Requesttitle1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_requesttitle1(inputs)
	return en_teams_requesttitle1(inputs)
});
export { teams_requesttitle1 as "teams.requestTitle" }