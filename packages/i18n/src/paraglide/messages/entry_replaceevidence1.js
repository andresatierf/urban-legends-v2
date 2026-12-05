/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Replaceevidence1Inputs */

const en_entry_replaceevidence1 = /** @type {(inputs: Entry_Replaceevidence1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Replace evidence`)
};

const pt_entry_replaceevidence1 = /** @type {(inputs: Entry_Replaceevidence1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Substituir provas`)
};

/**
* | output |
* | --- |
* | "Replace evidence" |
*
* @param {Entry_Replaceevidence1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_replaceevidence1 = /** @type {((inputs?: Entry_Replaceevidence1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Replaceevidence1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_replaceevidence1(inputs)
	return en_entry_replaceevidence1(inputs)
});
export { entry_replaceevidence1 as "entry.replaceEvidence" }