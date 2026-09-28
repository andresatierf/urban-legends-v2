/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Teams_Removebody1Inputs */

const en_teams_removebody1 = /** @type {(inputs: Teams_Removebody1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`They stop being a member and are told they were removed.`)
};

const pt_teams_removebody1 = /** @type {(inputs: Teams_Removebody1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Deixa de ser membro e é avisado de que foi removido.`)
};

/**
* | output |
* | --- |
* | "They stop being a member and are told they were removed." |
*
* @param {Teams_Removebody1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_removebody1 = /** @type {((inputs?: Teams_Removebody1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_Removebody1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_removebody1(inputs)
	return en_teams_removebody1(inputs)
});
export { teams_removebody1 as "teams.removeBody" }