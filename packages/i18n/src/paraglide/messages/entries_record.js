/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entries_RecordInputs */

const en_entries_record = /** @type {(inputs: Entries_RecordInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Record entry`)
};

const pt_entries_record = /** @type {(inputs: Entries_RecordInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Novo registo`)
};

/**
* | output |
* | --- |
* | "Record entry" |
*
* @param {Entries_RecordInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entries_record = /** @type {((inputs?: Entries_RecordInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entries_RecordInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entries_record(inputs)
	return en_entries_record(inputs)
});
export { entries_record as "entries.record" }