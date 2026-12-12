/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Group_WaitingInputs */

const en_entry_group_waiting = /** @type {(inputs: Entry_Group_WaitingInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Waiting for review`)
};

const pt_entry_group_waiting = /** @type {(inputs: Entry_Group_WaitingInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`À espera de revisão`)
};

/**
* | output |
* | --- |
* | "Waiting for review" |
*
* @param {Entry_Group_WaitingInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_group_waiting = /** @type {((inputs?: Entry_Group_WaitingInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Group_WaitingInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_group_waiting(inputs)
	return en_entry_group_waiting(inputs)
});
export { entry_group_waiting as "entry.group.waiting" }