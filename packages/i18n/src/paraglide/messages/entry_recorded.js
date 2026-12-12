/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_RecordedInputs */

const en_entry_recorded = /** @type {(inputs: Entry_RecordedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Entry recorded.`)
};

const pt_entry_recorded = /** @type {(inputs: Entry_RecordedInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Registo guardado.`)
};

/**
* | output |
* | --- |
* | "Entry recorded." |
*
* @param {Entry_RecordedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_recorded = /** @type {((inputs?: Entry_RecordedInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_RecordedInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_recorded(inputs)
	return en_entry_recorded(inputs)
});
export { entry_recorded as "entry.recorded" }