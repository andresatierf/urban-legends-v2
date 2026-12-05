/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entries_Needsmeemptybody3Inputs */

const en_entries_needsmeemptybody3 = /** @type {(inputs: Entries_Needsmeemptybody3Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Nothing is waiting on your evidence.`)
};

const pt_entries_needsmeemptybody3 = /** @type {(inputs: Entries_Needsmeemptybody3Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Nada está à espera das tuas provas.`)
};

/**
* | output |
* | --- |
* | "Nothing is waiting on your evidence." |
*
* @param {Entries_Needsmeemptybody3Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entries_needsmeemptybody3 = /** @type {((inputs?: Entries_Needsmeemptybody3Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entries_Needsmeemptybody3Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entries_needsmeemptybody3(inputs)
	return en_entries_needsmeemptybody3(inputs)
});
export { entries_needsmeemptybody3 as "entries.needsMeEmptyBody" }