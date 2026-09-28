/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ name: NonNullable<unknown> }} Teams_Disbandtitle1Inputs */

const en_teams_disbandtitle1 = /** @type {(inputs: Teams_Disbandtitle1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Leave and disband ${i?.name}?`)
};

const pt_teams_disbandtitle1 = /** @type {(inputs: Teams_Disbandtitle1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Sair e dissolver ${i?.name}?`)
};

/**
* | output |
* | --- |
* | "Leave and disband {name}?" |
*
* @param {Teams_Disbandtitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_disbandtitle1 = /** @type {((inputs: Teams_Disbandtitle1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_Disbandtitle1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_disbandtitle1(inputs)
	return en_teams_disbandtitle1(inputs)
});
export { teams_disbandtitle1 as "teams.disbandTitle" }