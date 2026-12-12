/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ name: NonNullable<unknown> }} Entry_Historyrecorded1Inputs */

const en_entry_historyrecorded1 = /** @type {(inputs: Entry_Historyrecorded1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.name} recorded this Entry`)
};

const pt_entry_historyrecorded1 = /** @type {(inputs: Entry_Historyrecorded1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`${i?.name} criou este registo`)
};

/**
* | output |
* | --- |
* | "{name} recorded this Entry" |
*
* @param {Entry_Historyrecorded1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_historyrecorded1 = /** @type {((inputs: Entry_Historyrecorded1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Historyrecorded1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_historyrecorded1(inputs)
	return en_entry_historyrecorded1(inputs)
});
export { entry_historyrecorded1 as "entry.historyRecorded" }