/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entries_Recordentry1Inputs */

const en_entries_recordentry1 = /** @type {(inputs: Entries_Recordentry1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Record entry`)
};

const pt_entries_recordentry1 = /** @type {(inputs: Entries_Recordentry1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Novo registo`)
};

/**
* | output |
* | --- |
* | "Record entry" |
*
* @param {Entries_Recordentry1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entries_recordentry1 = /** @type {((inputs?: Entries_Recordentry1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entries_Recordentry1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entries_recordentry1(inputs)
	return en_entries_recordentry1(inputs)
});
export { entries_recordentry1 as "entries.recordEntry" }