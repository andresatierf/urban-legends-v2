/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Recordedby1Inputs */

const en_entry_recordedby1 = /** @type {(inputs: Entry_Recordedby1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Recorded by`)
};

const pt_entry_recordedby1 = /** @type {(inputs: Entry_Recordedby1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Registada por`)
};

/**
* | output |
* | --- |
* | "Recorded by" |
*
* @param {Entry_Recordedby1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_recordedby1 = /** @type {((inputs?: Entry_Recordedby1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Recordedby1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_recordedby1(inputs)
	return en_entry_recordedby1(inputs)
});
export { entry_recordedby1 as "entry.recordedBy" }