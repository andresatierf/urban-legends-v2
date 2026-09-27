/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Newcompetition_Namerequired2Inputs */

const en_newcompetition_namerequired2 = /** @type {(inputs: Newcompetition_Namerequired2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Give the competition a name.`)
};

const pt_newcompetition_namerequired2 = /** @type {(inputs: Newcompetition_Namerequired2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Dá um nome à competição.`)
};

/**
* | output |
* | --- |
* | "Give the competition a name." |
*
* @param {Newcompetition_Namerequired2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const newcompetition_namerequired2 = /** @type {((inputs?: Newcompetition_Namerequired2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Newcompetition_Namerequired2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_newcompetition_namerequired2(inputs)
	return en_newcompetition_namerequired2(inputs)
});
export { newcompetition_namerequired2 as "newCompetition.nameRequired" }