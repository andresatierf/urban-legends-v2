/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entries_Yourevidence1Inputs */

const en_entries_yourevidence1 = /** @type {(inputs: Entries_Yourevidence1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Your evidence`)
};

const pt_entries_yourevidence1 = /** @type {(inputs: Entries_Yourevidence1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`As tuas provas`)
};

/**
* | output |
* | --- |
* | "Your evidence" |
*
* @param {Entries_Yourevidence1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entries_yourevidence1 = /** @type {((inputs?: Entries_Yourevidence1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entries_Yourevidence1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entries_yourevidence1(inputs)
	return en_entries_yourevidence1(inputs)
});
export { entries_yourevidence1 as "entries.yourEvidence" }