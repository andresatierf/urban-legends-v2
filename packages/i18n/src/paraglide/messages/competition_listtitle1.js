/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Competition_Listtitle1Inputs */

const en_competition_listtitle1 = /** @type {(inputs: Competition_Listtitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Competitions`)
};

const pt_competition_listtitle1 = /** @type {(inputs: Competition_Listtitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Competições`)
};

/**
* | output |
* | --- |
* | "Competitions" |
*
* @param {Competition_Listtitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const competition_listtitle1 = /** @type {((inputs?: Competition_Listtitle1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Competition_Listtitle1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_competition_listtitle1(inputs)
	return en_competition_listtitle1(inputs)
});
export { competition_listtitle1 as "competition.listTitle" }