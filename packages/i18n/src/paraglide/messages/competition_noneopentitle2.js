/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Competition_Noneopentitle2Inputs */

const en_competition_noneopentitle2 = /** @type {(inputs: Competition_Noneopentitle2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`No competition open`)
};

const pt_competition_noneopentitle2 = /** @type {(inputs: Competition_Noneopentitle2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Nenhuma competição aberta`)
};

/**
* | output |
* | --- |
* | "No competition open" |
*
* @param {Competition_Noneopentitle2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const competition_noneopentitle2 = /** @type {((inputs?: Competition_Noneopentitle2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Competition_Noneopentitle2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_competition_noneopentitle2(inputs)
	return en_competition_noneopentitle2(inputs)
});
export { competition_noneopentitle2 as "competition.noneOpenTitle" }