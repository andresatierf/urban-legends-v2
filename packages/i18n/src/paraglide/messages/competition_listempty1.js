/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Competition_Listempty1Inputs */

const en_competition_listempty1 = /** @type {(inputs: Competition_Listempty1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`No competitions yet.`)
};

const pt_competition_listempty1 = /** @type {(inputs: Competition_Listempty1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Ainda não há competições.`)
};

/**
* | output |
* | --- |
* | "No competitions yet." |
*
* @param {Competition_Listempty1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const competition_listempty1 = /** @type {((inputs?: Competition_Listempty1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Competition_Listempty1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_competition_listempty1(inputs)
	return en_competition_listempty1(inputs)
});
export { competition_listempty1 as "competition.listEmpty" }