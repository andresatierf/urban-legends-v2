/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Competition_Emptytitle1Inputs */

const en_competition_emptytitle1 = /** @type {(inputs: Competition_Emptytitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`No competitions yet`)
};

const pt_competition_emptytitle1 = /** @type {(inputs: Competition_Emptytitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Ainda não há competições`)
};

/**
* | output |
* | --- |
* | "No competitions yet" |
*
* @param {Competition_Emptytitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const competition_emptytitle1 = /** @type {((inputs?: Competition_Emptytitle1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Competition_Emptytitle1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_competition_emptytitle1(inputs)
	return en_competition_emptytitle1(inputs)
});
export { competition_emptytitle1 as "competition.emptyTitle" }