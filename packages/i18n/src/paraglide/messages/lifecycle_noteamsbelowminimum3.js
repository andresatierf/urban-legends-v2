/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Lifecycle_Noteamsbelowminimum3Inputs */

const en_lifecycle_noteamsbelowminimum3 = /** @type {(inputs: Lifecycle_Noteamsbelowminimum3Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Every Team has at least the minimum number of members.`)
};

const pt_lifecycle_noteamsbelowminimum3 = /** @type {(inputs: Lifecycle_Noteamsbelowminimum3Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Todas as Equipas têm pelo menos o número mínimo de membros.`)
};

/**
* | output |
* | --- |
* | "Every Team has at least the minimum number of members." |
*
* @param {Lifecycle_Noteamsbelowminimum3Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const lifecycle_noteamsbelowminimum3 = /** @type {((inputs?: Lifecycle_Noteamsbelowminimum3Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Lifecycle_Noteamsbelowminimum3Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_lifecycle_noteamsbelowminimum3(inputs)
	return en_lifecycle_noteamsbelowminimum3(inputs)
});
export { lifecycle_noteamsbelowminimum3 as "lifecycle.noTeamsBelowMinimum" }