/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Lifecycle_Teamsbelowminimum2Inputs */

const en_lifecycle_teamsbelowminimum2 = /** @type {(inputs: Lifecycle_Teamsbelowminimum2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Teams below the minimum size:`)
};

const pt_lifecycle_teamsbelowminimum2 = /** @type {(inputs: Lifecycle_Teamsbelowminimum2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Equipas abaixo do tamanho mínimo:`)
};

/**
* | output |
* | --- |
* | "Teams below the minimum size:" |
*
* @param {Lifecycle_Teamsbelowminimum2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const lifecycle_teamsbelowminimum2 = /** @type {((inputs?: Lifecycle_Teamsbelowminimum2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Lifecycle_Teamsbelowminimum2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_lifecycle_teamsbelowminimum2(inputs)
	return en_lifecycle_teamsbelowminimum2(inputs)
});
export { lifecycle_teamsbelowminimum2 as "lifecycle.teamsBelowMinimum" }