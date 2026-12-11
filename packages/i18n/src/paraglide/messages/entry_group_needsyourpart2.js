/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Group_Needsyourpart2Inputs */

const en_entry_group_needsyourpart2 = /** @type {(inputs: Entry_Group_Needsyourpart2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Needs your part`)
};

const pt_entry_group_needsyourpart2 = /** @type {(inputs: Entry_Group_Needsyourpart2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Precisam da tua parte`)
};

/**
* | output |
* | --- |
* | "Needs your part" |
*
* @param {Entry_Group_Needsyourpart2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_group_needsyourpart2 = /** @type {((inputs?: Entry_Group_Needsyourpart2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Group_Needsyourpart2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_group_needsyourpart2(inputs)
	return en_entry_group_needsyourpart2(inputs)
});
export { entry_group_needsyourpart2 as "entry.group.needsYourPart" }