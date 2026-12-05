/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Recordcompletion_Recorded1Inputs */

const en_recordcompletion_recorded1 = /** @type {(inputs: Recordcompletion_Recorded1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Completion recorded.`)
};

const pt_recordcompletion_recorded1 = /** @type {(inputs: Recordcompletion_Recorded1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Conclusão registada.`)
};

/**
* | output |
* | --- |
* | "Completion recorded." |
*
* @param {Recordcompletion_Recorded1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const recordcompletion_recorded1 = /** @type {((inputs?: Recordcompletion_Recorded1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Recordcompletion_Recorded1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_recordcompletion_recorded1(inputs)
	return en_recordcompletion_recorded1(inputs)
});
export { recordcompletion_recorded1 as "recordCompletion.recorded" }