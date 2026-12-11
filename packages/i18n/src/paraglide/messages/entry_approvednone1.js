/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Approvednone1Inputs */

const en_entry_approvednone1 = /** @type {(inputs: Entry_Approvednone1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`No approved entries yet. Entries show up here once a Reviewer approves them.`)
};

const pt_entry_approvednone1 = /** @type {(inputs: Entry_Approvednone1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Ainda sem registos aprovados. Os registos aparecem aqui quando um Revisor os aprova.`)
};

/**
* | output |
* | --- |
* | "No approved entries yet. Entries show up here once a Reviewer approves them." |
*
* @param {Entry_Approvednone1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_approvednone1 = /** @type {((inputs?: Entry_Approvednone1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Approvednone1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_approvednone1(inputs)
	return en_entry_approvednone1(inputs)
});
export { entry_approvednone1 as "entry.approvedNone" }