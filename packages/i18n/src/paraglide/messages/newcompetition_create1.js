/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Newcompetition_Create1Inputs */

const en_newcompetition_create1 = /** @type {(inputs: Newcompetition_Create1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Create competition`)
};

const pt_newcompetition_create1 = /** @type {(inputs: Newcompetition_Create1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Criar competição`)
};

/**
* | output |
* | --- |
* | "Create competition" |
*
* @param {Newcompetition_Create1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const newcompetition_create1 = /** @type {((inputs?: Newcompetition_Create1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Newcompetition_Create1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_newcompetition_create1(inputs)
	return en_newcompetition_create1(inputs)
});
export { newcompetition_create1 as "newCompetition.create" }