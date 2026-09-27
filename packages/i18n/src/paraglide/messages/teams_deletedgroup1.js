/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Teams_Deletedgroup1Inputs */

const en_teams_deletedgroup1 = /** @type {(inputs: Teams_Deletedgroup1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Deleted`)
};

const pt_teams_deletedgroup1 = /** @type {(inputs: Teams_Deletedgroup1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Eliminadas`)
};

/**
* | output |
* | --- |
* | "Deleted" |
*
* @param {Teams_Deletedgroup1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_deletedgroup1 = /** @type {((inputs?: Teams_Deletedgroup1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_Deletedgroup1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_deletedgroup1(inputs)
	return en_teams_deletedgroup1(inputs)
});
export { teams_deletedgroup1 as "teams.deletedGroup" }