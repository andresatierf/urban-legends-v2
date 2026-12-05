/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entries_Approvedemptybody2Inputs */

const en_entries_approvedemptybody2 = /** @type {(inputs: Entries_Approvedemptybody2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Entries show up here once a Reviewer approves them.`)
};

const pt_entries_approvedemptybody2 = /** @type {(inputs: Entries_Approvedemptybody2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Os registos aparecem aqui quando um Revisor os aprova.`)
};

/**
* | output |
* | --- |
* | "Entries show up here once a Reviewer approves them." |
*
* @param {Entries_Approvedemptybody2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entries_approvedemptybody2 = /** @type {((inputs?: Entries_Approvedemptybody2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entries_Approvedemptybody2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entries_approvedemptybody2(inputs)
	return en_entries_approvedemptybody2(inputs)
});
export { entries_approvedemptybody2 as "entries.approvedEmptyBody" }