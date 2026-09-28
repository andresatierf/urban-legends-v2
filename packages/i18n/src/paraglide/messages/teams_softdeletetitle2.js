/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ name: NonNullable<unknown> }} Teams_Softdeletetitle2Inputs */

const en_teams_softdeletetitle2 = /** @type {(inputs: Teams_Softdeletetitle2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Delete ${i?.name}?`)
};

const pt_teams_softdeletetitle2 = /** @type {(inputs: Teams_Softdeletetitle2Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Eliminar ${i?.name}?`)
};

/**
* | output |
* | --- |
* | "Delete {name}?" |
*
* @param {Teams_Softdeletetitle2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_softdeletetitle2 = /** @type {((inputs: Teams_Softdeletetitle2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_Softdeletetitle2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_softdeletetitle2(inputs)
	return en_teams_softdeletetitle2(inputs)
});
export { teams_softdeletetitle2 as "teams.softDeleteTitle" }