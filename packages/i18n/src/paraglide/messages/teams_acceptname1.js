/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ name: NonNullable<unknown> }} Teams_Acceptname1Inputs */

const en_teams_acceptname1 = /** @type {(inputs: Teams_Acceptname1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Accept ${i?.name}`)
};

const pt_teams_acceptname1 = /** @type {(inputs: Teams_Acceptname1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Aceitar ${i?.name}`)
};

/**
* | output |
* | --- |
* | "Accept {name}" |
*
* @param {Teams_Acceptname1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_acceptname1 = /** @type {((inputs: Teams_Acceptname1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_Acceptname1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_acceptname1(inputs)
	return en_teams_acceptname1(inputs)
});
export { teams_acceptname1 as "teams.acceptName" }