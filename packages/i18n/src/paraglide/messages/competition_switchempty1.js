/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Competition_Switchempty1Inputs */

const en_competition_switchempty1 = /** @type {(inputs: Competition_Switchempty1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`No competitions to show.`)
};

const pt_competition_switchempty1 = /** @type {(inputs: Competition_Switchempty1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Não há competições para mostrar.`)
};

/**
* | output |
* | --- |
* | "No competitions to show." |
*
* @param {Competition_Switchempty1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const competition_switchempty1 = /** @type {((inputs?: Competition_Switchempty1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Competition_Switchempty1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_competition_switchempty1(inputs)
	return en_competition_switchempty1(inputs)
});
export { competition_switchempty1 as "competition.switchEmpty" }