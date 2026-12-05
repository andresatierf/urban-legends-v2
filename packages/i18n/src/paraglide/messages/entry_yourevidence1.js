/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Yourevidence1Inputs */

const en_entry_yourevidence1 = /** @type {(inputs: Entry_Yourevidence1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Your evidence`)
};

const pt_entry_yourevidence1 = /** @type {(inputs: Entry_Yourevidence1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`As tuas provas`)
};

/**
* | output |
* | --- |
* | "Your evidence" |
*
* @param {Entry_Yourevidence1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_yourevidence1 = /** @type {((inputs?: Entry_Yourevidence1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Yourevidence1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_yourevidence1(inputs)
	return en_entry_yourevidence1(inputs)
});
export { entry_yourevidence1 as "entry.yourEvidence" }