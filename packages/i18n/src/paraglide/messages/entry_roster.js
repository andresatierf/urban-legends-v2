/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_RosterInputs */

const en_entry_roster = /** @type {(inputs: Entry_RosterInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Roster`)
};

const pt_entry_roster = /** @type {(inputs: Entry_RosterInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Participantes`)
};

/**
* | output |
* | --- |
* | "Roster" |
*
* @param {Entry_RosterInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_roster = /** @type {((inputs?: Entry_RosterInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_RosterInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_roster(inputs)
	return en_entry_roster(inputs)
});
export { entry_roster as "entry.roster" }