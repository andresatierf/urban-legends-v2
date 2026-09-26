/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Competition_Emptydescription1Inputs */

const en_competition_emptydescription1 = /** @type {(inputs: Competition_Emptydescription1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Competitions will show up here once they open.`)
};

const pt_competition_emptydescription1 = /** @type {(inputs: Competition_Emptydescription1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`As competições vão aparecer aqui quando abrirem.`)
};

/**
* | output |
* | --- |
* | "Competitions will show up here once they open." |
*
* @param {Competition_Emptydescription1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const competition_emptydescription1 = /** @type {((inputs?: Competition_Emptydescription1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Competition_Emptydescription1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_competition_emptydescription1(inputs)
	return en_competition_emptydescription1(inputs)
});
export { competition_emptydescription1 as "competition.emptyDescription" }