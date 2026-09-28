/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Teams_Transferfirst1Inputs */

const en_teams_transferfirst1 = /** @type {(inputs: Teams_Transferfirst1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Transfer captaincy first`)
};

const pt_teams_transferfirst1 = /** @type {(inputs: Teams_Transferfirst1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Passa primeiro a capitania`)
};

/**
* | output |
* | --- |
* | "Transfer captaincy first" |
*
* @param {Teams_Transferfirst1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_transferfirst1 = /** @type {((inputs?: Teams_Transferfirst1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_Transferfirst1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_transferfirst1(inputs)
	return en_teams_transferfirst1(inputs)
});
export { teams_transferfirst1 as "teams.transferFirst" }