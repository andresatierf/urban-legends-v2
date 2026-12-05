/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Recordcompletion_Submit1Inputs */

const en_recordcompletion_submit1 = /** @type {(inputs: Recordcompletion_Submit1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Record`)
};

const pt_recordcompletion_submit1 = /** @type {(inputs: Recordcompletion_Submit1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Registar`)
};

/**
* | output |
* | --- |
* | "Record" |
*
* @param {Recordcompletion_Submit1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const recordcompletion_submit1 = /** @type {((inputs?: Recordcompletion_Submit1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Recordcompletion_Submit1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_recordcompletion_submit1(inputs)
	return en_recordcompletion_submit1(inputs)
});
export { recordcompletion_submit1 as "recordCompletion.submit" }