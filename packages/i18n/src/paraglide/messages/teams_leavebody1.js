/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Teams_Leavebody1Inputs */

const en_teams_leavebody1 = /** @type {(inputs: Teams_Leavebody1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`You stop being a member of this Team.`)
};

const pt_teams_leavebody1 = /** @type {(inputs: Teams_Leavebody1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Deixas de ser membro desta Equipa.`)
};

/**
* | output |
* | --- |
* | "You stop being a member of this Team." |
*
* @param {Teams_Leavebody1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_leavebody1 = /** @type {((inputs?: Teams_Leavebody1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_Leavebody1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_leavebody1(inputs)
	return en_teams_leavebody1(inputs)
});
export { teams_leavebody1 as "teams.leaveBody" }