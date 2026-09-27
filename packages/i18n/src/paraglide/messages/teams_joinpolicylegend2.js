/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Teams_Joinpolicylegend2Inputs */

const en_teams_joinpolicylegend2 = /** @type {(inputs: Teams_Joinpolicylegend2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Who can join`)
};

const pt_teams_joinpolicylegend2 = /** @type {(inputs: Teams_Joinpolicylegend2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Quem pode entrar`)
};

/**
* | output |
* | --- |
* | "Who can join" |
*
* @param {Teams_Joinpolicylegend2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_joinpolicylegend2 = /** @type {((inputs?: Teams_Joinpolicylegend2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_Joinpolicylegend2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_joinpolicylegend2(inputs)
	return en_teams_joinpolicylegend2(inputs)
});
export { teams_joinpolicylegend2 as "teams.joinPolicyLegend" }