/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entries_RosterInputs */

const en_entries_roster = /** @type {(inputs: Entries_RosterInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Roster`)
};

const pt_entries_roster = /** @type {(inputs: Entries_RosterInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Participantes`)
};

/**
* | output |
* | --- |
* | "Roster" |
*
* @param {Entries_RosterInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entries_roster = /** @type {((inputs?: Entries_RosterInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entries_RosterInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entries_roster(inputs)
	return en_entries_roster(inputs)
});
export { entries_roster as "entries.roster" }