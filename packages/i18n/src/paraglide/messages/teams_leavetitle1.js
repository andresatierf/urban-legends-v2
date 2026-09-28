/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ name: NonNullable<unknown> }} Teams_Leavetitle1Inputs */

const en_teams_leavetitle1 = /** @type {(inputs: Teams_Leavetitle1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Leave ${i?.name}?`)
};

const pt_teams_leavetitle1 = /** @type {(inputs: Teams_Leavetitle1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Sair de ${i?.name}?`)
};

/**
* | output |
* | --- |
* | "Leave {name}?" |
*
* @param {Teams_Leavetitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_leavetitle1 = /** @type {((inputs: Teams_Leavetitle1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_Leavetitle1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_leavetitle1(inputs)
	return en_teams_leavetitle1(inputs)
});
export { teams_leavetitle1 as "teams.leaveTitle" }