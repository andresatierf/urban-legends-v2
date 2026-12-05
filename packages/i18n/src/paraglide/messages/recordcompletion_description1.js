/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Recordcompletion_Description1Inputs */

const en_recordcompletion_description1 = /** @type {(inputs: Recordcompletion_Description1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`For a completion you saw. The team gets the mission's points at once.`)
};

const pt_recordcompletion_description1 = /** @type {(inputs: Recordcompletion_Description1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Para uma conclusão que testemunhaste. A equipa recebe os pontos da missão de imediato.`)
};

/**
* | output |
* | --- |
* | "For a completion you saw. The team gets the mission's points at once." |
*
* @param {Recordcompletion_Description1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const recordcompletion_description1 = /** @type {((inputs?: Recordcompletion_Description1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Recordcompletion_Description1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_recordcompletion_description1(inputs)
	return en_recordcompletion_description1(inputs)
});
export { recordcompletion_description1 as "recordCompletion.description" }