/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Needsmeemptybody3Inputs */

const en_entry_needsmeemptybody3 = /** @type {(inputs: Entry_Needsmeemptybody3Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Nothing is waiting on your evidence.`)
};

const pt_entry_needsmeemptybody3 = /** @type {(inputs: Entry_Needsmeemptybody3Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Nada está à espera das tuas provas.`)
};

/**
* | output |
* | --- |
* | "Nothing is waiting on your evidence." |
*
* @param {Entry_Needsmeemptybody3Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_needsmeemptybody3 = /** @type {((inputs?: Entry_Needsmeemptybody3Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Needsmeemptybody3Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_needsmeemptybody3(inputs)
	return en_entry_needsmeemptybody3(inputs)
});
export { entry_needsmeemptybody3 as "entry.needsMeEmptyBody" }