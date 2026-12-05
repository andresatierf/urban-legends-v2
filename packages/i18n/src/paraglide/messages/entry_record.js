/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_RecordInputs */

const en_entry_record = /** @type {(inputs: Entry_RecordInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Record entry`)
};

const pt_entry_record = /** @type {(inputs: Entry_RecordInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Novo registo`)
};

/**
* | output |
* | --- |
* | "Record entry" |
*
* @param {Entry_RecordInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_record = /** @type {((inputs?: Entry_RecordInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_RecordInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_record(inputs)
	return en_entry_record(inputs)
});
export { entry_record as "entry.record" }