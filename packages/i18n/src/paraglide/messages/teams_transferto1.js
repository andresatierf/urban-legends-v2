/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ name: NonNullable<unknown> }} Teams_Transferto1Inputs */

const en_teams_transferto1 = /** @type {(inputs: Teams_Transferto1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Make ${i?.name} Captain`)
};

const pt_teams_transferto1 = /** @type {(inputs: Teams_Transferto1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Passar a capitania a ${i?.name}`)
};

/**
* | output |
* | --- |
* | "Make {name} Captain" |
*
* @param {Teams_Transferto1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_transferto1 = /** @type {((inputs: Teams_Transferto1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_Transferto1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_transferto1(inputs)
	return en_teams_transferto1(inputs)
});
export { teams_transferto1 as "teams.transferTo" }