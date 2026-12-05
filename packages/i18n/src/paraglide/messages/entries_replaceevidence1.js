/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entries_Replaceevidence1Inputs */

const en_entries_replaceevidence1 = /** @type {(inputs: Entries_Replaceevidence1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Replace evidence`)
};

const pt_entries_replaceevidence1 = /** @type {(inputs: Entries_Replaceevidence1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Substituir provas`)
};

/**
* | output |
* | --- |
* | "Replace evidence" |
*
* @param {Entries_Replaceevidence1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entries_replaceevidence1 = /** @type {((inputs?: Entries_Replaceevidence1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entries_Replaceevidence1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entries_replaceevidence1(inputs)
	return en_entries_replaceevidence1(inputs)
});
export { entries_replaceevidence1 as "entries.replaceEvidence" }