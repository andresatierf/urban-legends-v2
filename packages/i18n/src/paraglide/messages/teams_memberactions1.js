/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ name: NonNullable<unknown> }} Teams_Memberactions1Inputs */

const en_teams_memberactions1 = /** @type {(inputs: Teams_Memberactions1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Actions for ${i?.name}`)
};

const pt_teams_memberactions1 = /** @type {(inputs: Teams_Memberactions1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Ações para ${i?.name}`)
};

/**
* | output |
* | --- |
* | "Actions for {name}" |
*
* @param {Teams_Memberactions1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_memberactions1 = /** @type {((inputs: Teams_Memberactions1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_Memberactions1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_memberactions1(inputs)
	return en_teams_memberactions1(inputs)
});
export { teams_memberactions1 as "teams.memberActions" }