/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Approvedemptybody2Inputs */

const en_entry_approvedemptybody2 = /** @type {(inputs: Entry_Approvedemptybody2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Entries show up here once a Reviewer approves them.`)
};

const pt_entry_approvedemptybody2 = /** @type {(inputs: Entry_Approvedemptybody2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Os registos aparecem aqui quando um Revisor os aprova.`)
};

/**
* | output |
* | --- |
* | "Entries show up here once a Reviewer approves them." |
*
* @param {Entry_Approvedemptybody2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_approvedemptybody2 = /** @type {((inputs?: Entry_Approvedemptybody2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Approvedemptybody2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_approvedemptybody2(inputs)
	return en_entry_approvedemptybody2(inputs)
});
export { entry_approvedemptybody2 as "entry.approvedEmptyBody" }