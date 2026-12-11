/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ name: NonNullable<unknown> }} Teams_Captainnamed1Inputs */

const en_teams_captainnamed1 = /** @type {(inputs: Teams_Captainnamed1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Captain ${i?.name}`)
};

const pt_teams_captainnamed1 = /** @type {(inputs: Teams_Captainnamed1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Capitão ${i?.name}`)
};

/**
* | output |
* | --- |
* | "Captain {name}" |
*
* @param {Teams_Captainnamed1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_captainnamed1 = /** @type {((inputs: Teams_Captainnamed1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_Captainnamed1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_captainnamed1(inputs)
	return en_teams_captainnamed1(inputs)
});
export { teams_captainnamed1 as "teams.captainNamed" }